import { Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection, createConnection } from 'mongoose';
import { AppConfig } from '../app.config.provider';
import { FILM_MODEL, FilmsRepository } from './films.repository';
import { filmSchema } from './film.schema';

const MONGO_CONNECTION = Symbol('MONGO_CONNECTION');

@Module({
  providers: [
    {
      provide: MONGO_CONNECTION,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig>) =>
        createConnection(
          config.getOrThrow('DATABASE_URL', { infer: true }),
        ).asPromise(),
    },
    {
      provide: FILM_MODEL,
      inject: [MONGO_CONNECTION],
      useFactory: (connection: Connection) =>
        connection.model('Film', filmSchema),
    },
    FilmsRepository,
  ],
  exports: [FilmsRepository],
})
export class RepositoryModule implements OnApplicationShutdown {
  constructor(
    @Inject(MONGO_CONNECTION) private readonly connection: Connection,
  ) {}

  async onApplicationShutdown() {
    await this.connection.close();
  }
}
