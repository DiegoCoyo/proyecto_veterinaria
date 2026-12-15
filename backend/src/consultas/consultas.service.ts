import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import { CreateConsultaDto } from './dto/create-consulta.dto.js';
import { UpdateConsultaDto } from './dto/update-consulta.dto.js';

@Injectable()
export class ConsultasService {
  constructor(@Inject(BASEDEDATOS) private readonly db: mysql.Pool) {}

  async findAll() {
    const [rows] = await this.db.query(
      `SELECT co.id, co.id_cita, co.diagnostico, co.tratamiento, co.medicamentos, co.observaciones, co.fecha_registro,
              c.fecha AS cita_fecha, c.hora AS cita_hora, c.motivo,
              m.id AS id_mascota, m.nombre AS mascota_nombre, m.especie AS mascota_especie,
              d.nombre AS dueno_nombre,
              u.nombre AS veterinario_nombre
       FROM consultas co
       INNER JOIN citas c ON co.id_cita = c.id
       INNER JOIN mascotas m ON c.id_mascota = m.id
       INNER JOIN duenos d ON m.id_dueno = d.id
       INNER JOIN usuarios u ON c.id_veterinario = u.id
       ORDER BY co.id DESC`
    );
    return rows;
  }

  async findOne(id: number) {
    const [rows]: any = await this.db.query(
      `SELECT co.*, c.fecha AS cita_fecha, c.hora AS cita_hora, c.motivo,
              m.nombre AS mascota_nombre, d.nombre AS dueno_nombre, u.nombre AS veterinario_nombre
       FROM consultas co
       INNER JOIN citas c ON co.id_cita = c.id
       INNER JOIN mascotas m ON c.id_mascota = m.id
       INNER JOIN duenos d ON m.id_dueno = d.id
       INNER JOIN usuarios u ON c.id_veterinario = u.id
       WHERE co.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      throw new NotFoundException(`La consulta con id ${id} no existe`);
    }
    return rows[0];
  }

  // Buscar todas las consultas de una mascota (para el historial clinico)
  async findByMascota(idMascota: number) {
    const [rows] = await this.db.query(
      `SELECT co.id, co.id_cita, co.diagnostico, co.tratamiento, co.medicamentos, co.observaciones, co.fecha_registro,
              c.fecha AS cita_fecha, c.hora AS cita_hora, c.motivo,
              u.nombre AS veterinario_nombre
       FROM consultas co
       INNER JOIN citas c ON co.id_cita = c.id
       INNER JOIN usuarios u ON c.id_veterinario = u.id
       WHERE c.id_mascota = ?
       ORDER BY c.fecha DESC`,
      [idMascota]
    );
    return rows;
  }

  async create(dto: CreateConsultaDto) {
    // Verificar que la cita exista
    const [cita]: any = await this.db.query(
      'SELECT id, estado FROM citas WHERE id = ?',
      [dto.id_cita]
    );
    if (cita.length === 0) {
      throw new BadRequestException(`La cita con id ${dto.id_cita} no existe`);
    }

    // Verificar que la cita no tenga ya una consulta (id_cita es UNIQUE)
    const [existente]: any = await this.db.query(
      'SELECT id FROM consultas WHERE id_cita = ?',
      [dto.id_cita]
    );
    if (existente.length > 0) {
      throw new BadRequestException('Esta cita ya tiene una consulta registrada');
    }

    const [result]: any = await this.db.query(
      'INSERT INTO consultas (id_cita, diagnostico, tratamiento, medicamentos, observaciones) VALUES (?, ?, ?, ?, ?)',
      [dto.id_cita, dto.diagnostico, dto.tratamiento, dto.medicamentos || null, dto.observaciones || null]
    );

    // Marcar la cita como Completada
    await this.db.query('UPDATE citas SET estado = "Completada" WHERE id = ?', [dto.id_cita]);

    return this.findOne(result.insertId);
  }

  async update(id: number, dto: UpdateConsultaDto) {
    await this.findOne(id);
    const campos: string[] = [];
    const valores: any[] = [];
    if (dto.diagnostico) { campos.push('diagnostico = ?'); valores.push(dto.diagnostico); }
    if (dto.tratamiento) { campos.push('tratamiento = ?'); valores.push(dto.tratamiento); }
    if (dto.medicamentos !== undefined) { campos.push('medicamentos = ?'); valores.push(dto.medicamentos); }
    if (dto.observaciones !== undefined) { campos.push('observaciones = ?'); valores.push(dto.observaciones); }
    if (campos.length === 0) return this.findOne(id);
    valores.push(id);
    await this.db.query(`UPDATE consultas SET ${campos.join(', ')} WHERE id = ?`, valores);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.db.query('DELETE FROM consultas WHERE id = ?', [id]);
    return { message: `Consulta ${id} eliminada correctamente` };
  }
}