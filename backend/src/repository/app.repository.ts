import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { FilmDto, SessionDto } from '../films/dto/films.dto';
import { Film } from './entities/film.entity';
import { Schedule } from './entities/schedule.entity';
import { FilmsRepository, Reservations } from './films.repository';

@Injectable()
export class AppRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film) private readonly films: Repository<Film>,
    @InjectRepository(Schedule)
    private readonly schedules: Repository<Schedule>,
  ) {}

  list(): Promise<FilmDto[]> {
    return this.films.find();
  }

  async findSchedule(id: string): Promise<SessionDto[] | null> {
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
      return null;
    }
    const film = await this.films.findOne({
      where: { id },
      relations: { schedule: true },
      order: { schedule: { daytime: 'ASC', hall: 'ASC' } },
    });
    if (!film) {
      return null;
    }
    return film.schedule.map(
      ({ id, daytime, hall, rows, seats, price, taken }) => ({
        id,
        daytime,
        hall: String(hall),
        rows,
        seats,
        price,
        taken,
      }),
    );
  }

  reserve(reservations: Reservations): Promise<boolean> {
    return this.schedules.manager.transaction(async (manager) => {
      const requests = Array.from(reservations.values()).flat();
      const sessions = await manager.find(Schedule, {
        where: { id: In(requests.map(({ sessionId }) => sessionId)) },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });

      for (const { sessionId, places } of requests) {
        const session = sessions.find(({ id }) => id === sessionId);
        if (!session || places.some((place) => session.taken.includes(place))) {
          return false;
        }
        session.taken.push(...places);
      }

      await manager.save(sessions);
      return true;
    });
  }
}
