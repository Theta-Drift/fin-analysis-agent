import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { loadedEnv } from './config/configuration';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser('json', { limit: '10mb' });
  app.enableShutdownHooks();
  app.enableCors();

  const port = loadedEnv().PORT;
  await app.listen(port);
  Logger.log(`Financial Analysis Agent listening on http://localhost:${port}`);
}

bootstrap();
