import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateConsultaDto {
  @IsNumber({}, { message: 'El id de la cita es obligatorio' })
  id_cita: number;

  @IsString()
  @IsNotEmpty({ message: 'El diagnostico es obligatorio' })
  diagnostico: string;

  @IsString()
  @IsNotEmpty({ message: 'El tratamiento es obligatorio' })
  tratamiento: string;

  @IsOptional()
  @IsString()
  medicamentos?: string;

  @IsOptional()
  @IsString()
  observaciones?: string;
}