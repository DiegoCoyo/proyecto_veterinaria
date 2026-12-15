import { Module } from '@nestjs/common';
import { BaseDeDatosModule } from './basededatos/basededatos.module.js';
import { AuthModule } from './auth/auth.module.js';
import { DuenosModule } from './duenos/duenos.module.js';
import { MascotasModule } from './mascotas/mascotas.module.js';
import { CitasModule } from './citas/citas.module.js';
import { ConsultasModule } from './consultas/consultas.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { LogsModule } from './logs/logs.module.js';

@Module({
  imports: [
    BaseDeDatosModule,
    AuthModule,
    DuenosModule,
    MascotasModule,
    CitasModule,
    ConsultasModule,
    UsuariosModule,
    LogsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}