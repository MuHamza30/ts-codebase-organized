import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { AuthorizeOrderDto } from './dto/authorize-order.dto';
import { OrderResponse } from './interfaces/order.interface';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<OrderResponse> {
    return this.ordersService.createOrder(createOrderDto);
  }

  @Get(':id')
  async getOrder(@Param('id') id: string): Promise<OrderResponse> {
    return this.ordersService.getOrder(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateOrder(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ): Promise<void> {
    return this.ordersService.updateOrder(id, updateOrderDto);
  }

  @Post(':id/authorize')
  @HttpCode(HttpStatus.OK)
  async authorizeOrder(
    @Param('id') id: string,
    @Body() authorizeOrderDto?: AuthorizeOrderDto,
  ): Promise<OrderResponse> {
    return this.ordersService.authorizeOrder(id, authorizeOrderDto);
  }
}

