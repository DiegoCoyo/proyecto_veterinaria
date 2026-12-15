import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CitasService } from './citas.service.js';
import { CreateCitaDto } from './dto/create-cita.dto.js';
import { UpdateCitaDto } from './dto/update-cita.dto.js';

@ApiTags('Citas')
@Controller('citas')
export class CitasController {
  constructor(private readonly citasService: CitasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas las citas' })
  findAll() {
    return this.citasService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una cita por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.citasService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Agendar una nueva cita' })
  create(@Body() dto: CreateCitaDto) {
    return this.citasService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar una cita' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCitaDto) {
    return this.citasService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancelar una cita' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.citasService.remove(id);
  }
}