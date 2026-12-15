import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import { CreateMascotaDto } from './dto/create-mascota.dto.js';
import { UpdateMascotaDto } from './dto/update-mascota.dto.js';

@Injectable()
export class MascotasService {
  constructor(@Inject(BASEDEDATOS) private readonly db: mysql.Pool) {}

  async findAll() {
    const [rows] = await this.db.query(
      `SELECT m.id, m.nombre, m.especie, m.raza, m.edad, m.peso, m.sexo, m.id_dueno, m.estado,
              d.nombre AS dueno_nombre, d.telefono AS dueno_telefono
       FROM mascotas m
       INNER JOIN duenos d ON m.id_dueno = d.id
       WHERE m.estado = 1
       ORDER BY m.id DESC`
    );
    return rows;
  }

  async findOne(id: number) {
    const [rows]: any = await this.db.query(
      `SELECT m.*, d.nombre AS dueno_nombre, d.telefono AS dueno_telefono
       FROM mascotas m
       INNER JOIN duenos d ON m.id_dueno = d.id
       WHERE m.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      throw new NotFoundException(`La mascota con id ${id} no existe`);
    }
    return rows[0];
  }

  async create(dto: CreateMascotaDto) {
    // Verificar que el dueno exista
    const [dueno]: any = await this.db.query(
      'SELECT id FROM duenos WHERE id = ? AND estado = 1',
      [dto.id_dueno]
    );
    if (dueno.length === 0) {
      throw new BadRequestException(`El dueno con id ${dto.id_dueno} no existe o esta inactivo`);
    }

    const [result]: any = await this.db.query(
      'INSERT INTO mascotas (nombre, especie, raza, edad, peso, sexo, id_dueno) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [dto.nombre, dto.especie, dto.raza || null, dto.edad || null, dto.peso || null, dto.sexo, dto.id_dueno]
    );
    return { id: result.insertId, ...dto, estado: 1 };
  }

  async update(id: number, dto: UpdateMascotaDto) {
    await this.findOne(id);
    const campos: string[] = [];
    const valores: any[] = [];
    if (dto.nombre) { campos.push('nombre = ?'); valores.push(dto.nombre); }
    if (dto.especie) { campos.push('especie = ?'); valores.push(dto.especie); }
    if (dto.raza !== undefined) { campos.push('raza = ?'); valores.push(dto.raza); }
    if (dto.edad !== undefined) { campos.push('edad = ?'); valores.push(dto.edad); }
    if (dto.peso !== undefined) { campos.push('peso = ?'); valores.push(dto.peso); }
    if (dto.sexo) { campos.push('sexo = ?'); valores.push(dto.sexo); }
    if (dto.id_dueno) { campos.push('id_dueno = ?'); valores.push(dto.id_dueno); }
    if (campos.length === 0) return this.findOne(id);
    valores.push(id);
    await this.db.query(`UPDATE mascotas SET ${campos.join(', ')} WHERE id = ?`, valores);
    return this.findOne(id);
  }

	// Eliminacion fisica: borra la mascota de la BD
  async remove(id: number) {
    await this.findOne(id);

    // Verificar si la mascota tiene citas asociadas
    const [citas]: any = await this.db.query(
      'SELECT id FROM citas WHERE id_mascota = ?',
      [id]
    );
    if (citas.length > 0) {
      throw new BadRequestException(
        'No se puede eliminar la mascota porque tiene citas registradas'
      );
    }

    await this.db.query('DELETE FROM mascotas WHERE id = ?', [id]);
    return { message: `Mascota ${id} eliminada correctamente` };
  }
}