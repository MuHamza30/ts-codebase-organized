import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateOrderRequest, PayPalOrder } from '../models/paypal.model';

@Injectable({
  providedIn: 'root',
})
export class PayPalService {
  private apiUrl = 'http://localhost:3000/paypal';

  constructor(private http: HttpClient) {}

  createOrder(request: CreateOrderRequest): Observable<PayPalOrder> {
    return this.http.post<PayPalOrder>(`${this.apiUrl}/create-order`, request);
  }

  captureOrder(orderId: string): Observable<PayPalOrder> {
    return this.http.post<PayPalOrder>(`${this.apiUrl}/capture-order/${orderId}`, {});
  }

  getOrder(orderId: string): Observable<PayPalOrder> {
    return this.http.get<PayPalOrder>(`${this.apiUrl}/order/${orderId}`);
  }
}

