import { NestFactory } from '@nestjs/core';
import { AppConfig, configProvider } from './app.config.provider';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.enableShutdownHooks();
  await app.listen(app.get<AppConfig>(configProvider.KEY).port);
}
bootstrap();
