import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export class TicketRequestDto {
  film: string;
  session: string;
  row: number;
  seat: number;
}

export class TicketDto extends TicketRequestDto {
  id: string;
  daytime: string;
  price: number;
}

export class OrderDto {
  email: string;
  phone: string;
  tickets: TicketRequestDto[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

@Injectable()
export class OrderBodyPipe implements PipeTransform<unknown, OrderDto> {
  transform(body: unknown): OrderDto {
    if (!isRecord(body)) {
      throw new BadRequestException({ error: 'Некорректный формат заказа' });
    }

    const { email, phone, tickets } = body;
    if (
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof phone !== 'string' ||
      !/^\+?[\d ()-]+$/.test(phone) ||
      !/^\d{10,15}$/.test(phone.replace(/\D/g, ''))
    ) {
      throw new BadRequestException({
        error: 'Укажите корректные email и телефон',
      });
    }
    if (!Array.isArray(tickets) || tickets.length === 0) {
      throw new BadRequestException({
        error: 'В заказе должен быть хотя бы один билет',
      });
    }

    return { email, phone, tickets: tickets.map(parseTicket) };
  }
}

function parseTicket(ticket: unknown): TicketRequestDto {
  if (
    !isRecord(ticket) ||
    typeof ticket.film !== 'string' ||
    !ticket.film.trim() ||
    typeof ticket.session !== 'string' ||
    !ticket.session.trim() ||
    !isPositiveInteger(ticket.row) ||
    !isPositiveInteger(ticket.seat)
  ) {
    throw new BadRequestException({ error: 'Некорректные данные билета' });
  }

  return {
    film: ticket.film,
    session: ticket.session,
    row: ticket.row,
    seat: ticket.seat,
  };
}
