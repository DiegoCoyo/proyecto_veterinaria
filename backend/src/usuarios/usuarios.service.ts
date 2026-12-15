import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';

@Injectable()
export class UsuariosService {
  constructor(@Inject(BASEDEDATOS) private readonly db: mysql.Pool) {}

  async findAll() {
    const [rows] = await this.db.query(
      'SELECT id, nombre, correo, rol, created_at FROM usuarios ORDER BY id ASC'
    );
    return rows;
  }

  async findOne(id: number) {
    const [rows]: any = await this.db.query(
      'SELECT id, nombre, correo, rol, created_at FROM usuarios WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      throw new NotFoundException(`El usuario con id ${id} no existe`);
    }
    return rows[0];
  }

  async create(dto: CreateUsuarioDto) {
    // Verificar correo duplicado
    const [existe]: any = await this.db.query(
      'SELECT id FROM usuarios WHERE correo = ?',
      [dto.correo]
    );
    if (existe.length > 0) {
      throw new BadRequestException('El correo ya esta registrado');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const [result]: any = await this.db.query(
      'INSERT INTO usuarios (nombre, correo, password, rol) VALUES (?, ?, ?, ?)',
      [dto.nombre, dto.correo, passwordHash, dto.rol]
    );

    return { id: result.insertId, nombre: dto.nombre, correo: dto.correo, rol: dto.rol };
  }

  async update(id: number, dto: UpdateUsuarioDto) {
    await this.findOne(id);
    const campos: string[] = [];
    const valores: any[] = [];
    if (dto.nombre) { campos.push('nombre = ?'); valores.push(dto.nombre); }
    if (dto.correo) { campos.push('correo = ?'); valores.push(dto.correo); }
    if (dto.rol) { campos.push('rol = ?'); valores.push(dto.rol); }
    if (dto.password) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(dto.password, salt);
      campos.push('password = ?'); valores.push(hash);
    }
    if (campos.length === 0) return this.findOne(id);
    valores.push(id);
    await this.db.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);
    return this.findOne(id);
  }

  async remove(id: number) {
    if (id === 1) {
      throw new BadRequestException('No se puede eliminar al administrador principal');
    }
    await this.findOne(id);
    await this.db.query('DELETE FROM usuarios WHERE id = ?', [id]);
    return { message: `Usuario ${id} eliminado correctamente` };
  }
}