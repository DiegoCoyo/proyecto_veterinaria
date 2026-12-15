import { IsString, IsNotEmpty, IsNumber, IsEnum } from 'class-validator';

export enum EventoLog {
  INGRESO = 'ingreso',
  SALIDA = 'salida',
}

export class CreateLogDto {
  @IsNumber({}, { message: 'El id del usuario es obligatorio' })
  id_usuario: number;

  @IsString()
  @IsNotEmpty({ message: 'La IP es obligatoria' })
  ip: string;

  @IsString()
  navegador: string;

  @IsEnum(EventoLog, { message: 'El evento debe ser ingreso o salida' })
  evento: EventoLog;
}