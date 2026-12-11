import { Controller, Get, Param } from '@nestjs/common';
import { FilmsService } from './films.service';

@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  list() {
    return this.filmsService.list();
  }

  @Get(':id/schedule')
  schedule(@Param('id') id: string) {
    return this.filmsService.schedule(id);
  }
}
