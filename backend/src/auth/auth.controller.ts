import { Controller, Post, Body, HttpCode, HttpStatus, Req } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import type { Request } from 'express';

@ApiTags('Autenticacion')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar un nuevo usuario' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesion' })
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress || 'desconocida';
    const navegador = req.headers['user-agent'] || 'desconocido';
    return this.authService.login(dto, ip, navegador);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cerrar sesion (registra salida en logs)' })
  async logout(@Body() body: { id_usuario: number }, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress || 'desconocida';
    const navegador = req.headers['user-agent'] || 'desconocido';
    return this.authService.logout(body.id_usuario, ip, navegador);
  }

  @Post('recuperar-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Recuperar contrasena (genera una temporal)' })
  async recuperarPassword(@Body() body: { correo: string }) {
    return this.authService.recuperarPassword(body.correo);
  }
}