import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DuenosService } from './duenos.service.js';
import { CreateDuenoDto } from './dto/create-dueno.dto.js';
import { UpdateDuenoDto } from './dto/update-dueno.dto.js';

@ApiTags('Duenos')
@Controller('duenos')
export class DuenosController {
  constructor(private readonly duenosService: DuenosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los duenos activos' })
  findAll() {
    return this.duenosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un dueno por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.duenosService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo dueno' })
  create(@Body() dto: CreateDuenoDto) {
    return this.duenosService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un dueno' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDuenoDto) {
    return this.duenosService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar un dueno (eliminacion logica)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.duenosService.remove(id);
  }
}