import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { OrderBodyPipe, OrderDto } from './dto/order.dto';
import { OrderService } from './order.service';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  create(@Body(OrderBodyPipe) order: OrderDto) {
    return this.orderService.create(order);
  }
}
