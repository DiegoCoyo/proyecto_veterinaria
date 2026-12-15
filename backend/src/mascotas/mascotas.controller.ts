import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MascotasService } from './mascotas.service.js';
import { CreateMascotaDto } from './dto/create-mascota.dto.js';
import { UpdateMascotaDto } from './dto/update-mascota.dto.js';

@ApiTags('Mascotas')
@Controller('mascotas')
export class MascotasController {
  constructor(private readonly mascotasService: MascotasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas las mascotas activas' })
  findAll() {
    return this.mascotasService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una mascota por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mascotasService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar una nueva mascota' })
  create(@Body() dto: CreateMascotaDto) {
    return this.mascotasService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar una mascota' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMascotaDto) {
    return this.mascotasService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar una mascota (eliminacion logica)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.mascotasService.remove(id);
  }
}