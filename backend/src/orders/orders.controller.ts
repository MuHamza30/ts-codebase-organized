import { Controller, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponse } from './interfaces/order.interface';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<OrderResponse> {
    return this.ordersService.createOrder(createOrderDto);
  }

  @Post(':orderId/authorize')
  @HttpCode(HttpStatus.OK)
  async authorizeOrder(@Param('orderId') orderId: string): Promise<OrderResponse> {
    return this.ordersService.authorizeOrder(orderId);
  }
}

