import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import { CreateCitaDto } from './dto/create-cita.dto.js';
import { UpdateCitaDto } from './dto/update-cita.dto.js';

@Injectable()
export class CitasService {
  constructor(@Inject(BASEDEDATOS) private readonly db: mysql.Pool) {}

  async findAll() {
    const [rows] = await this.db.query(
      `SELECT c.id, c.id_mascota, c.id_veterinario, c.fecha, c.hora, c.motivo, c.estado,
              m.nombre AS mascota_nombre, m.especie AS mascota_especie,
              d.nombre AS dueno_nombre,
              u.nombre AS veterinario_nombre
       FROM citas c
       INNER JOIN mascotas m ON c.id_mascota = m.id
       INNER JOIN duenos d ON m.id_dueno = d.id
       INNER JOIN usuarios u ON c.id_veterinario = u.id
       ORDER BY c.fecha DESC, c.hora DESC`
    );
    return rows;
  }

  async findOne(id: number) {
    const [rows]: any = await this.db.query(
      `SELECT c.*, m.nombre AS mascota_nombre, d.nombre AS dueno_nombre, u.nombre AS veterinario_nombre
       FROM citas c
       INNER JOIN mascotas m ON c.id_mascota = m.id
       INNER JOIN duenos d ON m.id_dueno = d.id
       INNER JOIN usuarios u ON c.id_veterinario = u.id
       WHERE c.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      throw new NotFoundException(`La cita con id ${id} no existe`);
    }
    return rows[0];
  }

  async create(dto: CreateCitaDto) {
    // Verificar que la mascota exista y este activa
    const [mascota]: any = await this.db.query(
      'SELECT id FROM mascotas WHERE id = ? AND estado = 1',
      [dto.id_mascota]
    );
    if (mascota.length === 0) {
      throw new BadRequestException(`La mascota con id ${dto.id_mascota} no existe o esta inactiva`);
    }

    // Verificar que el veterinario exista
    const [vet]: any = await this.db.query(
      'SELECT id FROM usuarios WHERE id = ? AND rol = "veterinario"',
      [dto.id_veterinario]
    );
    if (vet.length === 0) {
      throw new BadRequestException(`El veterinario con id ${dto.id_veterinario} no existe`);
    }

    // Validar que no haya cruce de horario para el mismo veterinario en la misma fecha/hora
    const [cruce]: any = await this.db.query(
      'SELECT id FROM citas WHERE id_veterinario = ? AND fecha = ? AND hora = ? AND estado IN ("Pendiente", "Completada")',
      [dto.id_veterinario, dto.fecha, dto.hora]
    );
    if (cruce.length > 0) {
      throw new BadRequestException('El veterinario ya tiene una cita en esa fecha y hora');
    }

    const [result]: any = await this.db.query(
      'INSERT INTO citas (id_mascota, id_veterinario, fecha, hora, motivo, estado) VALUES (?, ?, ?, ?, ?, ?)',
      [dto.id_mascota, dto.id_veterinario, dto.fecha, dto.hora, dto.motivo, dto.estado || 'Pendiente']
    );
    return this.findOne(result.insertId);
  }

  async update(id: number, dto: UpdateCitaDto) {
    await this.findOne(id);
    const campos: string[] = [];
    const valores: any[] = [];
    if (dto.id_mascota) { campos.push('id_mascota = ?'); valores.push(dto.id_mascota); }
    if (dto.id_veterinario) { campos.push('id_veterinario = ?'); valores.push(dto.id_veterinario); }
    if (dto.fecha) { campos.push('fecha = ?'); valores.push(dto.fecha); }
    if (dto.hora) { campos.push('hora = ?'); valores.push(dto.hora); }
    if (dto.motivo) { campos.push('motivo = ?'); valores.push(dto.motivo); }
    if (dto.estado) { campos.push('estado = ?'); valores.push(dto.estado); }
    if (campos.length === 0) return this.findOne(id);
    valores.push(id);
    await this.db.query(`UPDATE citas SET ${campos.join(', ')} WHERE id = ?`, valores);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    // Las citas se cancelan (no se borran)
    await this.db.query('UPDATE citas SET estado = "Cancelada" WHERE id = ?', [id]);
    return { message: `Cita ${id} cancelada correctamente` };
  }
}