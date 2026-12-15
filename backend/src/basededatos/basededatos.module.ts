import { Module, Global } from '@nestjs/common';
import * as mysql from 'mysql2/promise';

export const BASEDEDATOS = 'BASEDEDATOS';

@Global()
@Module({
  providers: [
    {
      provide: BASEDEDATOS,
      useFactory: async () => {
        return mysql.createPool({
          host: 'localhost',
          port: 3306,
          database: 'veterinaria_db',
          user: 'root',
          password: '',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
        });
      },
    },
  ],
  exports: [BASEDEDATOS],
})
export class BaseDeDatosModule {}