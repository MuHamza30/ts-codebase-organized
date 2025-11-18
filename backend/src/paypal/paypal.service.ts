import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { CreateOrderDto } from './dto/create-order.dto';
import { PayPalOrderResponse } from './dto/paypal-order.dto';

@Injectable()
export class PayPalService {
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    // Load PayPal configuration from environment variables
    this.baseUrl = this.configService.get<string>('PAYPAL_API_URL') || 'https://api.sandbox.paypal.com';
    this.clientId = this.configService.get<string>('PAYPAL_CLIENT_ID') || '';
    this.clientSecret = this.configService.get<string>('PAYPAL_CLIENT_SECRET') || '';

    // Validate that credentials are provided
    if (!this.clientId || !this.clientSecret) {
      console.warn('Warning: PayPal credentials not found in environment variables. Please set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in your .env file.');
    }
  }

  private async getAccessToken(): Promise<string> {
    try {
      if (!this.clientId || !this.clientSecret) {
        throw new HttpException(
          'PayPal credentials are missing. Please set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in your .env file.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v1/oauth2/token`,
          'grant_type=client_credentials',
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              Authorization: `Basic ${auth}`,
            },
          },
        ),
      );
      return response.data.access_token;
    } catch (error) {
      console.error('PayPal access token error:', error.response?.data || error.message);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        error.response?.data?.error_description || 
        error.response?.data?.message || 
        'Failed to get PayPal access token. Please check your credentials.',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createOrder(createOrderDto: CreateOrderDto): Promise<PayPalOrderResponse> {
    try {
      const accessToken = await this.getAccessToken();
      const currency = createOrderDto.currency || 'USD';
      
      // Get base URL for return/cancel URLs
      const baseUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:4200';
      
      const orderData = {
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: currency,
              value: createOrderDto.price.toFixed(2),
            },
            description: createOrderDto.itemName,
          },
        ],
        application_context: {
          brand_name: 'Demo Store',
          landing_page: 'NO_PREFERENCE',
          user_action: 'PAY_NOW',
          return_url: `${baseUrl}/checkout/success`,
          cancel_url: `${baseUrl}/checkout/cancel`,
        },
      };

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/checkout/orders`,
          orderData,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
          },
        ),
      );

      return response.data;
    } catch (error) {
      console.error('PayPal create order error:', error.response?.data || error.message);
      throw new HttpException(
        error.response?.data?.message || 'Failed to create PayPal order',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async captureOrder(orderId: string): Promise<PayPalOrderResponse> {
    try {
      const accessToken = await this.getAccessToken();

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/checkout/orders/${orderId}/capture`,
          {},
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
          },
        ),
      );

      return response.data;
    } catch (error) {
      console.error('PayPal capture order error:', error.response?.data || error.message);
      throw new HttpException(
        error.response?.data?.message || 'Failed to capture PayPal order',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getOrder(orderId: string): Promise<PayPalOrderResponse> {
    try {
      const accessToken = await this.getAccessToken();

      const response = await firstValueFrom(
        this.httpService.get(
          `${this.baseUrl}/v2/checkout/orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        ),
      );

      return response.data;
    } catch (error) {
      console.error('PayPal get order error:', error.response?.data || error.message);
      throw new HttpException(
        error.response?.data?.message || 'Failed to get PayPal order',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

