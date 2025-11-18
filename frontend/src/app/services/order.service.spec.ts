import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OrderService } from './order.service';
import { CreateOrderRequest, Order } from '../models/order.model';

describe('OrderService', () => {
  let service: OrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OrderService],
    });

    service = TestBed.inject(OrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create an order', () => {
    const payload = buildCreatePayload();

    service.createOrder(payload).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/orders');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
  });

  it('should authorize an order', () => {
    const mockOrder: Order = {
      ...buildCreatePayload(),
      id: 'ORDER-123',
      status: 'CREATED',
      create_time: new Date().toISOString(),
      update_time: new Date().toISOString(),
    };

    service.authorizeOrder(mockOrder.id).subscribe();

    const req = httpMock.expectOne(
      `http://localhost:3000/orders/${mockOrder.id}/authorize`,
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
  });
});

function buildCreatePayload(): CreateOrderRequest {
  return {
    purchase_units: [
      {
        reference_id: 'PU-1',
        amount: { currency_code: 'USD', value: '10.00' },
        items: [
          {
            name: 'Test Item',
            quantity: '1',
            unit_amount: { currency_code: 'USD', value: '10.00' },
          },
        ],
      },
    ],
    application_context: {
      return_url: 'http://localhost:4200/return',
      cancel_url: 'http://localhost:4200/cancel',
    },
    payment_source: {
      type: 'CARD',
      card: { brand: 'VISA', last_digits: '1111' },
    },
  };
}


