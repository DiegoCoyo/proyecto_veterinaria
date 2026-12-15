import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LogsService } from './logs.service.js';
import { CreateLogDto } from './dto/create-log.dto.js';

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los logs de acceso' })
  findAll() {
    return this.logsService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un log de acceso' })
  create(@Body() dto: CreateLogDto) {
    return this.logsService.create(dto);
  }
}