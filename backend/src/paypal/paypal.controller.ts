import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { PayPalService } from './paypal.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PayPalOrderResponse } from './dto/paypal-order.dto';

@Controller('paypal')
export class PayPalController {
  constructor(private readonly paypalService: PayPalService) {}

  @Post('create-order')
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<PayPalOrderResponse> {
    return this.paypalService.createOrder(createOrderDto);
  }

  @Post('capture-order/:orderId')
  @HttpCode(HttpStatus.OK)
  async captureOrder(@Param('orderId') orderId: string): Promise<PayPalOrderResponse> {
    return this.paypalService.captureOrder(orderId);
  }

  @Get('order/:orderId')
  async getOrder(@Param('orderId') orderId: string): Promise<PayPalOrderResponse> {
    return this.paypalService.getOrder(orderId);
  }
}

