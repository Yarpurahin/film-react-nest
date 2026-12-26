import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppConfig } from './app.config.provider';
import { JsonLogger } from './logger/json.logger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(JsonLogger));
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.enableShutdownHooks();
  const config = app.get<ConfigService<AppConfig>>(ConfigService);
  await app.listen(config.getOrThrow('PORT', { infer: true }));
}
bootstrap();
