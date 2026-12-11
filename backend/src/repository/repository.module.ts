import { Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { Connection, createConnection } from 'mongoose';
import { AppConfig, configProvider } from '../app.config.provider';
import { FILM_MODEL, FilmsRepository } from './films.repository';
import { filmSchema } from './film.schema';

const MONGO_CONNECTION = Symbol('MONGO_CONNECTION');

@Module({
  providers: [
    {
      provide: MONGO_CONNECTION,
      inject: [configProvider.KEY],
      useFactory: (config: AppConfig) =>
        createConnection(config.database.url).asPromise(),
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
