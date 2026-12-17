import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/configuration';
import { EnvModule } from './config/env.module';
import { ControllersModule } from './controllers/controllers.module';
import { MetricsModule } from './metrics';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env'],
      validate: validateEnv,
    }),
    EnvModule,
    MetricsModule,
    ControllersModule,
  ],
})
export class AppModule {}
