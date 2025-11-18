import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import {
  Client,
  Environment,
  LogLevel,
  OrdersController,
  CheckoutPaymentIntent,
  ApiError,
  CustomError,
} from '@paypal/paypal-server-sdk';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponse } from './interfaces/order.interface';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);
  private readonly ordersController: OrdersController;
  private readonly client: Client;

  constructor() {
    // Initialize PayPal client
    // TODO: Move credentials to environment variables
    this.client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: process.env.PAYPAL_CLIENT_ID || 'YOUR_CLIENT_ID',
        oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET || 'YOUR_CLIENT_SECRET',
      },
      timeout: 0,
      environment: (process.env.PAYPAL_ENVIRONMENT as Environment) || Environment.Sandbox,
      logging: {
        logLevel: LogLevel.Info,
        logRequest: {
          logBody: true,
        },
        logResponse: {
          logHeaders: true,
        },
      },
    });

    this.ordersController = new OrdersController(this.client);
  }

  async createOrder(createOrderDto: CreateOrderDto): Promise<OrderResponse> {
    try {
      const intent =
        createOrderDto.intent === 'CAPTURE'
          ? CheckoutPaymentIntent.Capture
          : CheckoutPaymentIntent.Authorize;

      const createOrderRequest = {
        body: {
          intent,
          purchaseUnits: createOrderDto.purchaseUnits.map((unit) => ({
            amount: {
              currencyCode: unit.amount.currencyCode,
              value: unit.amount.value,
            },
            items: unit.items?.map((item) => ({
              name: item.name,
              unitAmount: {
                currencyCode: item.unitAmount.currencyCode,
                value: item.unitAmount.value,
              },
              quantity: item.quantity,
            })),
          })),
          applicationContext: createOrderDto.applicationContext
            ? {
                returnUrl: createOrderDto.applicationContext.returnUrl,
                cancelUrl: createOrderDto.applicationContext.cancelUrl,
              }
            : undefined,
        },
        prefer: 'return=representation' as const,
      };

      this.logger.log('Creating PayPal order...');
      const response = await this.ordersController.createOrder(createOrderRequest);

      if (!response.result) {
        throw new BadRequestException('Failed to create order: No result returned');
      }

      this.logger.log(`Order created successfully: ${response.result.id}`);
      return this.mapOrderResponse(response.result);
    } catch (error) {
      this.logger.error('Error creating order:', error);
      if (error instanceof ApiError) {
        throw new BadRequestException(
          `PayPal API Error: ${error.statusCode} - ${JSON.stringify(error.body)}`,
        );
      } else if (error instanceof CustomError) {
        throw new BadRequestException(
          `PayPal Error: ${error.result?.name} - ${error.result?.message}`,
        );
      }
      throw error;
    }
  }

  async authorizeOrder(orderId: string): Promise<OrderResponse> {
    try {
      const authorizeOrderRequest = {
        id: orderId,
        prefer: 'return=representation' as const,
      };

      this.logger.log(`Authorizing PayPal order: ${orderId}`);
      const response = await this.ordersController.authorizeOrder(authorizeOrderRequest);

      if (!response.result) {
        throw new BadRequestException('Failed to authorize order: No result returned');
      }

      this.logger.log(`Order authorized successfully: ${response.result.id}`);
      return this.mapOrderResponse(response.result);
    } catch (error) {
      this.logger.error('Error authorizing order:', error);
      if (error instanceof ApiError) {
        throw new BadRequestException(
          `PayPal API Error: ${error.statusCode} - ${JSON.stringify(error.body)}`,
        );
      } else if (error instanceof CustomError) {
        throw new BadRequestException(
          `PayPal Error: ${error.result?.name} - ${error.result?.message}`,
        );
      }
      throw error;
    }
  }

  private mapOrderResponse(paypalOrder: any): OrderResponse {
    return {
      id: paypalOrder.id,
      status: paypalOrder.status,
      intent: paypalOrder.intent,
      purchaseUnits: paypalOrder.purchaseUnits || [],
      links: paypalOrder.links || [],
      createTime: paypalOrder.createTime,
      updateTime: paypalOrder.updateTime,
    };
  }
}

