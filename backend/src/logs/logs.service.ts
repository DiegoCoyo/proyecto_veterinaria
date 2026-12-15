import { Injectable, Inject } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import { CreateLogDto } from './dto/create-log.dto.js';

@Injectable()
export class LogsService {
  constructor(@Inject(BASEDEDATOS) private readonly db: mysql.Pool) {}

  async findAll() {
    const [rows] = await this.db.query(
      `SELECT l.id, l.id_usuario, l.ip, l.navegador, l.evento, l.fecha_hora, u.nombre AS usuario_nombre
       FROM logs_acceso l
       INNER JOIN usuarios u ON l.id_usuario = u.id
       ORDER BY l.fecha_hora DESC`
    );
    return rows;
  }

  async create(dto: CreateLogDto) {
    const [result]: any = await this.db.query(
      'INSERT INTO logs_acceso (id_usuario, ip, navegador, evento) VALUES (?, ?, ?, ?)',
      [dto.id_usuario, dto.ip, dto.navegador, dto.evento]
    );
    return { id: result.insertId, ...dto };
  }
}