import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConsultasService } from './consultas.service.js';
import { CreateConsultaDto } from './dto/create-consulta.dto.js';
import { UpdateConsultaDto } from './dto/update-consulta.dto.js';

@ApiTags('Consultas')
@Controller('consultas')
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas las consultas' })
  findAll() {
    return this.consultasService.findAll();
  }

  @Get('mascota/:idMascota')
  @ApiOperation({ summary: 'Listar consultas de una mascota (historial clinico)' })
  findByMascota(@Param('idMascota', ParseIntPipe) idMascota: number) {
    return this.consultasService.findByMascota(idMascota);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una consulta por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.consultasService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar una nueva consulta' })
  create(@Body() dto: CreateConsultaDto) {
    return this.consultasService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar una consulta' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateConsultaDto) {
    return this.consultasService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una consulta' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.consultasService.remove(id);
  }
}