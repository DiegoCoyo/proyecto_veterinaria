import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import { CreateDuenoDto } from './dto/create-dueno.dto.js';
import { UpdateDuenoDto } from './dto/update-dueno.dto.js';

@Injectable()
export class DuenosService {
  constructor(@Inject(BASEDEDATOS) private readonly db: mysql.Pool) {}

  // Listar solo duenos activos (eliminacion logica)
  async findAll() {
    const [rows] = await this.db.query(
      'SELECT id, nombre, telefono, correo, direccion, estado, created_at FROM duenos WHERE estado = 1 ORDER BY id DESC'
    );
    return rows;
  }

  async findOne(id: number) {
    const [rows]: any = await this.db.query(
      'SELECT id, nombre, telefono, correo, direccion, estado FROM duenos WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      throw new NotFoundException(`El dueno con id ${id} no existe`);
    }
    return rows[0];
  }

  async create(dto: CreateDuenoDto) {
    const [result]: any = await this.db.query(
      'INSERT INTO duenos (nombre, telefono, correo, direccion) VALUES (?, ?, ?, ?)',
      [dto.nombre, dto.telefono, dto.correo || null, dto.direccion || null]
    );
    return { id: result.insertId, ...dto, estado: 1 };
  }

  async update(id: number, dto: UpdateDuenoDto) {
    await this.findOne(id); // Lanza 404 si no existe
    const campos: string[] = [];
    const valores: any[] = [];
    if (dto.nombre) { campos.push('nombre = ?'); valores.push(dto.nombre); }
    if (dto.telefono) { campos.push('telefono = ?'); valores.push(dto.telefono); }
    if (dto.correo !== undefined) { campos.push('correo = ?'); valores.push(dto.correo); }
    if (dto.direccion !== undefined) { campos.push('direccion = ?'); valores.push(dto.direccion); }
    if (campos.length === 0) return this.findOne(id);
    valores.push(id);
    await this.db.query(`UPDATE duenos SET ${campos.join(', ')} WHERE id = ?`, valores);
    return this.findOne(id);
  }

    // Eliminacion fisica: borra el dueno y sus mascotas (si no tienen citas)
  async remove(id: number) {
    await this.findOne(id);

    // Verificar si el dueno tiene mascotas con citas asociadas
    const [citas]: any = await this.db.query(
      `SELECT c.id FROM citas c
       INNER JOIN mascotas m ON c.id_mascota = m.id
       WHERE m.id_dueno = ?`,
      [id]
    );
    if (citas.length > 0) {
      throw new BadRequestException(
        'No se puede eliminar el dueno porque sus mascotas tienen citas registradas'
      );
    }

    // Borrar primero las mascotas del dueno (por la FK) y luego el dueno
    await this.db.query('DELETE FROM mascotas WHERE id_dueno = ?', [id]);
    await this.db.query('DELETE FROM duenos WHERE id = ?', [id]);
    return { message: `Dueno ${id} eliminado correctamente` };
  }
}