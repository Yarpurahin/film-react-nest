import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  const service = { create: jest.fn() };
  const ticket = { film: 'film', session: 'session', row: 1, seat: 2 };
  const order = {
    email: 'test@example.com',
    phone: '+70000000000',
    tickets: [ticket],
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();
    controller = module.get(OrderController);
  });

  it('передаёт заказ сервису и возвращает оформленные билеты', async () => {
    const result = {
      total: 1,
      items: [
        {
          ...ticket,
          id: 'ticket',
          price: 350,
          daytime: '2024-06-28T10:00:00Z',
        },
      ],
    };
    service.create.mockResolvedValueOnce(result);
    expect(await controller.create(order)).toEqual(result);
    expect(service.create).toHaveBeenCalledWith(order);
  });

  it('передаёт ошибку бронирования занятого места', async () => {
    const error = new BadRequestException('Место занято');
    service.create.mockRejectedValueOnce(error);
    await expect(controller.create(order)).rejects.toBe(error);
  });
});
