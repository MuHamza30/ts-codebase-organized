import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import {
  Client,
  Environment,
  LogLevel,
  OrdersController,
  CheckoutPaymentIntent,
  PatchOp,
  Order,
} from '@paypal/paypal-server-sdk';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto, PatchOperationDto } from './dto/update-order.dto';
import { AuthorizeOrderDto } from './dto/authorize-order.dto';
import { OrderResponse } from './interfaces/order.interface';

@Injectable()
export class OrdersService {
  private ordersController: OrdersController;
  private client: Client;

  constructor() {
    // Initialize PayPal client
    // In production, these should come from environment variables
    const clientId = process.env.PAYPAL_CLIENT_ID || 'YOUR_CLIENT_ID';
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET || 'YOUR_CLIENT_SECRET';
    const environment = process.env.PAYPAL_ENVIRONMENT === 'production' 
      ? Environment.Production 
      : Environment.Sandbox;

    this.client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: clientId,
        oAuthClientSecret: clientSecret,
      },
      timeout: 0,
      environment: environment,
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
      const request = {
        body: {
          intent: createOrderDto.intent === 'AUTHORIZE' 
            ? CheckoutPaymentIntent.Authorize 
            : CheckoutPaymentIntent.Capture,
          purchaseUnits: createOrderDto.purchaseUnits.map((unit) => ({
            referenceId: unit.referenceId || 'default',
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
          applicationContext: createOrderDto.applicationContext ? {
            returnUrl: createOrderDto.applicationContext.returnUrl,
            cancelUrl: createOrderDto.applicationContext.cancelUrl,
            brandName: createOrderDto.applicationContext.brandName,
            locale: createOrderDto.applicationContext.locale,
            landingPage: createOrderDto.applicationContext.landingPage as any,
            shippingPreference: createOrderDto.applicationContext.shippingPreference as any,
            userAction: createOrderDto.applicationContext.userAction as any,
          } : undefined,
        },
        prefer: 'return=representation',
      };

      const response = await this.ordersController.createOrder(request);
      return response.result as unknown as OrderResponse;
    } catch (error: any) {
      if (error.statusCode) {
        throw new BadRequestException(
          `PayPal API Error: ${error.statusCode} - ${JSON.stringify(error.body)}`
        );
      }
      throw new InternalServerErrorException(
        `Failed to create order: ${error.message}`
      );
    }
  }

  async updateOrder(orderId: string, updateOrderDto: UpdateOrderDto): Promise<void> {
    try {
      // Convert our DTO format to PayPal's patch format
      const patchOperations = updateOrderDto.operations.map((op: PatchOperationDto) => {
        const patchOp: any = {
          op: this.mapPatchOp(op.op),
          path: op.path,
        };

        if (op.value !== undefined) {
          patchOp.value = op.value;
        }
        if (op.from) {
          patchOp.from = op.from;
        }

        return patchOp;
      });

      const request = {
        id: orderId,
        body: patchOperations,
      };

      await this.ordersController.patchOrder(request);
    } catch (error: any) {
      if (error.statusCode) {
        throw new BadRequestException(
          `PayPal API Error: ${error.statusCode} - ${JSON.stringify(error.body)}`
        );
      }
      throw new InternalServerErrorException(
        `Failed to update order: ${error.message}`
      );
    }
  }

  async authorizeOrder(orderId: string, authorizeOrderDto?: AuthorizeOrderDto): Promise<OrderResponse> {
    try {
      const request: any = {
        id: orderId,
        prefer: 'return=representation',
      };

      // If payment source is provided, include it in the request
      if (authorizeOrderDto?.paymentSource) {
        request.body = {
          paymentSource: authorizeOrderDto.paymentSource,
        };
      }

      const response = await this.ordersController.authorizeOrder(request);
      return response.result as unknown as OrderResponse;
    } catch (error: any) {
      if (error.statusCode) {
        throw new BadRequestException(
          `PayPal API Error: ${error.statusCode} - ${JSON.stringify(error.body)}`
        );
      }
      throw new InternalServerErrorException(
        `Failed to authorize order: ${error.message}`
      );
    }
  }

  async getOrder(orderId: string): Promise<OrderResponse> {
    try {
      const request = {
        id: orderId,
      };

      const response = await this.ordersController.getOrder(request);
      return response.result as unknown as OrderResponse;
    } catch (error: any) {
      if (error.statusCode) {
        throw new BadRequestException(
          `PayPal API Error: ${error.statusCode} - ${JSON.stringify(error.body)}`
        );
      }
      throw new InternalServerErrorException(
        `Failed to get order: ${error.message}`
      );
    }
  }

  private mapPatchOp(op: string): PatchOp {
    switch (op) {
      case 'add':
        return PatchOp.Add;
      case 'remove':
        return PatchOp.Remove;
      case 'replace':
        return PatchOp.Replace;
      case 'move':
        return PatchOp.Move;
      case 'copy':
        return PatchOp.Copy;
      case 'test':
        return PatchOp.Test;
      default:
        return PatchOp.Replace;
    }
  }
}

