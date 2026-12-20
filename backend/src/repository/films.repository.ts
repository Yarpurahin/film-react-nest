import { FilmDto, SessionDto } from '../films/dto/films.dto';

export interface SessionReservation {
  sessionId: string;
  places: string[];
}

export type Reservations = Map<string, SessionReservation[]>;

export abstract class FilmsRepository {
  abstract list(): Promise<FilmDto[]>;
  abstract findSchedule(id: string): Promise<SessionDto[] | null>;
  abstract reserve(reservations: Reservations): Promise<boolean>;
}
