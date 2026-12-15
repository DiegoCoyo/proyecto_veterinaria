import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { LogsModule } from '../logs/logs.module.js'; 

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: 'MI_SECRETO_VETCARE_2026',
      signOptions: { expiresIn: '1d' },
    }),
    LogsModule, 
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}