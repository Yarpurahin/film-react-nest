import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfig } from '../app.config.provider';
import { AppRepository } from './app.repository';
import { Film } from './entities/film.entity';
import { Schedule } from './entities/schedule.entity';
import { FilmsRepository } from './films.repository';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const url = new URL(config.get('DATABASE_URL', { infer: true }));
        return {
          type: config.get<AppConfig['DATABASE_DRIVER']>('DATABASE_DRIVER'),
          host: url.hostname,
          port: Number(url.port || 5432),
          database: url.pathname.slice(1),
          username: config.get('DATABASE_USERNAME', { infer: true }),
          password: config.get('DATABASE_PASSWORD', { infer: true }),
          autoLoadEntities: true,
          synchronize: false,
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FilmsRepository, useClass: AppRepository }],
  exports: [FilmsRepository],
})
export class RepositoryModule {}
