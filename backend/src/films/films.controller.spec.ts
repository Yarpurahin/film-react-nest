import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;
  const service = { list: jest.fn(), schedule: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();
    controller = module.get(FilmsController);
  });

  it('возвращает список фильмов и их количество', async () => {
    const result = { total: 1, items: [{ id: 'film' }] };
    service.list.mockResolvedValueOnce(result);
    expect(await controller.list()).toEqual(result);
    expect(service.list).toHaveBeenCalledTimes(1);
  });

  it('запрашивает расписание по идентификатору фильма', async () => {
    const result = { total: 1, items: [{ id: 'session' }] };
    service.schedule.mockResolvedValueOnce(result);
    expect(await controller.schedule('film')).toEqual(result);
    expect(service.schedule).toHaveBeenCalledWith('film');
  });

  it('передаёт ошибку поиска неизвестного фильма', async () => {
    const error = new NotFoundException();
    service.schedule.mockRejectedValueOnce(error);
    await expect(controller.schedule('missing')).rejects.toBe(error);
  });
});
