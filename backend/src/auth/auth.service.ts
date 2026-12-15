import { Injectable, Inject, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { BASEDEDATOS } from '../basededatos/basededatos.module.js';
import * as mysql from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { LogsService } from '../logs/logs.service.js';
import { EventoLog } from '../logs/dto/create-log.dto.js'; // <-- NUEVO

@Injectable()
export class AuthService {
  constructor(
    @Inject(BASEDEDATOS) private readonly db: mysql.Pool,
    private readonly jwtService: JwtService,
    private readonly logsService: LogsService,
  ) {}

  // 1. REGISTRO DE USUARIO
  async register(dto: RegisterDto) {
    const [existe]: any = await this.db.query(
      'SELECT id FROM usuarios WHERE correo = ?',
      [dto.correo],
    );
    if (existe.length > 0) {
      throw new BadRequestException('El correo ya esta registrado');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const [result]: any = await this.db.query(
      'INSERT INTO usuarios (nombre, correo, password, rol) VALUES (?, ?, ?, ?)',
      [dto.nombre, dto.correo, passwordHash, dto.rol],
    );

    return {
      id: result.insertId,
      nombre: dto.nombre,
      correo: dto.correo,
      rol: dto.rol,
    };
  }

  // 2. LOGIN
  async login(dto: LoginDto, ip: string, navegador: string) {
    const [rows]: any = await this.db.query(
      'SELECT id, nombre, correo, password, rol FROM usuarios WHERE correo = ?',
      [dto.correo],
    );

    if (rows.length === 0) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const usuario = rows[0];
    const passwordValida = await bcrypt.compare(dto.password, usuario.password);
    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const payload = {
      sub: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol,
    };
    const token = this.jwtService.sign(payload);

    // Registrar el ingreso en los logs (usando el enum)
    await this.logsService.create({
      id_usuario: usuario.id,
      ip: ip || 'desconocida',
      navegador: navegador || 'desconocido',
      evento: EventoLog.INGRESO,
    });

    return {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    };
  }

  // 3. LOGOUT (registra la salida)
  async logout(idUsuario: number, ip: string, navegador: string) {
    await this.logsService.create({
      id_usuario: idUsuario,
      ip: ip || 'desconocida',
      navegador: navegador || 'desconocido',
      evento: EventoLog.SALIDA,
    });
    return { message: 'Sesion cerrada correctamente' };
  }

    // 4. RECUPERAR CONTRASENA (genera una temporal y la devuelve)
  async recuperarPassword(correo: string) {
    const [rows]: any = await this.db.query(
      'SELECT id, nombre FROM usuarios WHERE correo = ?',
      [correo],
    );
    if (rows.length === 0) {
      throw new NotFoundException('Correo no registrado');
    }

    // Generar una contrasena temporal aleatoria de 8 caracteres
    const nuevaPassword = Math.random().toString(36).slice(-8);
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(nuevaPassword, salt);

    await this.db.query(
      'UPDATE usuarios SET password = ? WHERE correo = ?',
      [passwordHash, correo],
    );

    return {
      message: 'Contrasena restablecida correctamente',
      nuevaPassword, 
    };
  }
}