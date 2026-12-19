import { Injectable, NotFoundException } from '@nestjs/common';
import { FilmsRepository } from '../repository/films.repository';
import { ListDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async list() {
    return new ListDto(await this.filmsRepository.list());
  }

  async schedule(id: string) {
    const sessions = await this.filmsRepository.findSchedule(id);
    if (!sessions) {
      throw new NotFoundException({ error: 'Фильм не найден' });
    }
    return new ListDto(sessions);
  }
}
