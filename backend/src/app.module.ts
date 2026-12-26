import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';

import { validateConfig } from './app.config.provider';
import { FilmsModule } from './films/films.module';
import { JsonLogger } from './logger/json.logger';
import { OrderModule } from './order/order.module';

@Module({
  providers: [JsonLogger],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateConfig,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public', 'content'),
      serveRoot: '/content',
    }),
    FilmsModule,
    OrderModule,
  ],
})
export class AppModule {}
