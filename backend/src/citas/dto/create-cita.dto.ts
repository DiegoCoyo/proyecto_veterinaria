import { IsString, IsNotEmpty, IsNumber, IsEnum, IsDateString } from 'class-validator';

export enum EstadoCita {
  PENDIENTE = 'Pendiente',
  COMPLETADA = 'Completada',
  CANCELADA = 'Cancelada',
  NO_ASISTIO = 'No Asistio',
}

export class CreateCitaDto {
  @IsNumber({}, { message: 'El id de la mascota es obligatorio' })
  id_mascota: number;

  @IsNumber({}, { message: 'El id del veterinario es obligatorio' })
  id_veterinario: number;

  @IsDateString({}, { message: 'La fecha debe ser valida (YYYY-MM-DD)' })
  fecha: string;

  @IsString()
  @IsNotEmpty({ message: 'La hora es obligatoria' })
  hora: string;

  @IsString()
  @IsNotEmpty({ message: 'El motivo es obligatorio' })
  motivo: string;

  @IsEnum(EstadoCita, { message: 'Estado invalido' })
  estado?: EstadoCita;
}