import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ListDto, SessionDto } from '../films/dto/films.dto';
import { FilmsRepository, Reservations } from '../repository/films.repository';
import { OrderDto, TicketDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(order: OrderDto): Promise<ListDto<TicketDto>> {
    const schedules = new Map<string, SessionDto[]>();
    const reservations: Reservations = new Map();
    const tickets: TicketDto[] = [];

    for (const ticket of order.tickets) {
      let schedule = schedules.get(ticket.film);
      if (!schedule) {
        schedule = await this.filmsRepository.findSchedule(ticket.film);
        if (!schedule) {
          throw new BadRequestException({ error: 'Фильм не найден' });
        }
        schedules.set(ticket.film, schedule);
      }

      const session = schedule.find(({ id }) => id === ticket.session);
      if (!session) {
        throw new BadRequestException({ error: 'Сеанс не найден' });
      }
      if (ticket.row > session.rows || ticket.seat > session.seats) {
        throw new BadRequestException({ error: 'Место за пределами зала' });
      }

      let filmReservations = reservations.get(ticket.film);
      if (!filmReservations) {
        filmReservations = [];
        reservations.set(ticket.film, filmReservations);
      }
      let reservation = filmReservations.find(
        ({ sessionId }) => sessionId === session.id,
      );
      if (!reservation) {
        reservation = { sessionId: session.id, places: [] };
        filmReservations.push(reservation);
      }

      const place = `${ticket.row}:${ticket.seat}`;
      if (reservation.places.includes(place)) {
        throw new BadRequestException({
          error: 'Место указано в заказе дважды',
        });
      }
      reservation.places.push(place);

      tickets.push({
        ...ticket,
        id: randomUUID(),
        daytime: session.daytime,
        price: session.price,
      });
    }

    if (!(await this.filmsRepository.reserve(reservations))) {
      throw new BadRequestException({
        error: 'Одно или несколько мест уже заняты',
      });
    }
    return new ListDto(tickets);
  }
}
