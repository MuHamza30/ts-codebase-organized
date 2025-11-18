import { BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, ShippingDto } from './dto/order.dto';

const basePayload: CreateOrderDto = {
  purchase_units: [
    {
      reference_id: 'PUHF',
      amount: {
        currency_code: 'USD',
        value: '100.00',
      },
      items: [
        {
          name: 'Camera',
          quantity: '1',
          unit_amount: {
            currency_code: 'USD',
            value: '100.00',
          },
        },
      ],
    },
  ],
  application_context: {
    return_url: 'https://example.com/return',
    cancel_url: 'https://example.com/cancel',
  },
};

const shipping: ShippingDto = {
  name: { full_name: 'Jane Doe' },
  address: {
    address_line_1: '123 Main St',
    admin_area_2: 'Austin',
    admin_area_1: 'TX',
    postal_code: '73301',
    country_code: 'US',
  },
};

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(() => {
    service = new OrdersService();
  });

  it('creates a new order in CREATED status', () => {
    const order = service.create(basePayload);

    expect(order.id).toBeDefined();
    expect(order.status).toBe('CREATED');
    expect(order.purchase_units[0].items).toHaveLength(1);
  });

  it('updates the shipping details on a created order', () => {
    const { id } = service.create(basePayload);

    const updated = service.update(id, { shipping });

    expect(updated.purchase_units[0].shipping).toEqual(shipping);
  });

  it('prevents updates once the order is authorized', () => {
    const { id } = service.create({
      ...basePayload,
      payment_source: {
        type: 'CARD',
        card: { brand: 'VISA', last_digits: '1111' },
      },
    });

    service.authorize(id);

    expect(() => service.update(id, { shipping })).toThrow(
      BadRequestException,
    );
  });

  it('authorizes an approved order', () => {
    const { id } = service.create(basePayload);

    service.update(id, { status: 'APPROVED' });
    const authorized = service.authorize(id);

    expect(authorized.status).toBe('AUTHORIZED');
    expect(authorized.authorization_id).toBeDefined();
  });

  it('authorizes a created order when a payment source exists', () => {
    const { id } = service.create({
      ...basePayload,
      payment_source: {
        type: 'PAYPAL',
        payer_id: 'PAYER-123',
      },
    });

    const authorized = service.authorize(id);

    expect(authorized.status).toBe('AUTHORIZED');
  });

  it('rejects authorization when there is no approval or payment source', () => {
    const { id } = service.create(basePayload);

    expect(() => service.authorize(id)).toThrow(BadRequestException);
  });
});

