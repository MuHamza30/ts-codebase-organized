import { randomUUID } from 'crypto';
import { CreateOrderDto } from '../dto/order.dto';

export interface Order extends CreateOrderDto {
  id: string;
  status: 'CREATED' | 'APPROVED' | 'AUTHORIZED';
  create_time: string;
  update_time: string;
  intent: 'AUTHORIZE';
  authorization_id?: string;
  authorization_time?: string;
}

export const buildOrder = (id: string, payload: CreateOrderDto): Order => {
  const timestamp = new Date().toISOString();

  return {
    id,
    intent: payload.intent ?? 'AUTHORIZE',
    status: 'CREATED',
    purchase_units: payload.purchase_units,
    payment_source: payload.payment_source,
    application_context: payload.application_context,
    create_time: timestamp,
    update_time: timestamp,
  };
};

export const generateOrderId = () => `ORDER-${randomUUID()}`;
export const generateAuthorizationId = () => `AUTH-${randomUUID()}`;


