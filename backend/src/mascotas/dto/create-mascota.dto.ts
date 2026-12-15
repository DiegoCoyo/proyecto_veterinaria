import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum } from 'class-validator';

export enum Sexo {
  MACHO = 'Macho',
  HEMBRA = 'Hembra',
}

export class CreateMascotaDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'La especie es obligatoria' })
  especie: string;

  @IsOptional()
  @IsString()
  raza?: string;

  @IsOptional()
  @IsString()
  edad?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El peso debe ser un numero' })
  peso?: number;

  @IsEnum(Sexo, { message: 'El sexo debe ser Macho o Hembra' })
  sexo: Sexo;

  @IsNumber({}, { message: 'El id del dueno es obligatorio' })
  id_dueno: number;
}