import { IsString, IsNotEmpty, IsOptional, IsEmail, Length } from 'class-validator';

export class CreateDuenoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'El telefono es obligatorio' })
  @Length(8, 8, { message: 'El telefono debe tener 8 digitos' })
  telefono: string;

  @IsOptional()
  @IsEmail({}, { message: 'El correo debe ser valido' })
  correo?: string;

  @IsOptional()
  @IsString()
  direccion?: string;
}