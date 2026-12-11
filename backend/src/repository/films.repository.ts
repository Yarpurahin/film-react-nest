import { Inject, Injectable } from '@nestjs/common';
import { FilterQuery, Model } from 'mongoose';
import { FilmDto, SessionDto } from '../films/dto/films.dto';
import { FilmRecord } from './film.schema';

export const FILM_MODEL = Symbol('FILM_MODEL');

export interface SessionReservation {
  sessionId: string;
  places: string[];
}

export type Reservations = Map<string, SessionReservation[]>;

class SeatUnavailableError extends Error {}

@Injectable()
export class FilmsRepository {
  constructor(@Inject(FILM_MODEL) private readonly films: Model<FilmRecord>) {}

  async list(): Promise<FilmDto[]> {
    return this.films.find({}, { _id: 0, __v: 0, schedule: 0 }).lean().exec();
  }

  async findSchedule(id: string): Promise<SessionDto[] | null> {
    const film = await this.films
      .findOne({ id }, { _id: 0, schedule: 1 })
      .lean()
      .exec();
    if (!film) {
      return null;
    }
    return (film.schedule ?? []).map(
      ({ id, daytime, hall, rows, seats, price, taken }) => ({
        id,
        daytime,
        hall: String(hall),
        rows,
        seats,
        price,
        taken: taken ?? [],
      }),
    );
  }

  async reserve(reservations: Reservations): Promise<boolean> {
    const undo: (() => Promise<unknown>)[] = [];

    try {
      for (const [filmId, sessions] of reservations) {
        const conditions: FilterQuery<FilmRecord>[] = [];
        const arrayFilters: Record<string, string>[] = [];
        const add: Record<string, { $each: string[] }> = {};
        const remove: Record<string, { $in: string[] }> = {};

        sessions.forEach(({ sessionId, places }, index) => {
          const alias = `session${index}`;
          const takenPath = `schedule.$[${alias}].taken`;
          conditions.push({
            schedule: {
              $elemMatch: { id: sessionId, taken: { $nin: places } },
            },
          });
          arrayFilters.push({ [`${alias}.id`]: sessionId });
          add[takenPath] = { $each: places };
          remove[takenPath] = { $in: places };
        });

        const result = await this.films.updateOne(
          { id: filmId, $and: conditions },
          { $addToSet: add },
          { arrayFilters },
        );
        if (result.modifiedCount !== 1) {
          throw new SeatUnavailableError();
        }

        undo.push(() =>
          this.films
            .updateOne({ id: filmId }, { $pull: remove }, { arrayFilters })
            .exec(),
        );
      }
      return true;
    } catch (error) {
      await Promise.all(undo.map((release) => release()));
      if (error instanceof SeatUnavailableError) {
        return false;
      }
      throw error;
    }
  }
}
