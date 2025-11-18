import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateOrderPayload,
  Order,
  Shipping,
  UpdateOrderPayload,
} from '../models/order.model';
import { Item } from '../models/item.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = 'http://localhost:3000/orders';

  constructor(private http: HttpClient) {}

  createOrder(payload: CreateOrderPayload): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, payload);
  }

  createOrderForItem(item: Item, shipping?: Shipping): Observable<Order> {
    const payload: CreateOrderPayload = {
      purchase_units: [
        {
          reference_id: `PU-${item.id}`,
          description: item.description,
          amount: {
            currency_code: 'USD',
            value: item.price.toFixed(2),
          },
          items: [
            {
              name: item.name,
              description: item.description,
              quantity: '1',
              unit_amount: {
                currency_code: 'USD',
                value: item.price.toFixed(2),
              },
            },
          ],
          shipping,
        },
      ],
      payment_source: {
        type: 'PAYPAL',
        payer_id: 'PAYER-DEMO-001',
        description: 'Demo PayPal buyer',
      },
      application_context: {
        return_url: 'https://example.com/return',
        cancel_url: 'https://example.com/cancel',
      },
    };

    return this.createOrder(payload);
  }

  updateOrder(id: string, payload: UpdateOrderPayload): Observable<Order> {
    return this.http.patch<Order>(`${this.apiUrl}/${id}`, payload);
  }

  authorizeOrder(id: string): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/${id}/authorize`, {});
  }
}

