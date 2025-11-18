import {
  ApplicationContextDto,
  CreateOrderDto,
  OrderStatus,
  PaymentSourceDto,
  PurchaseUnitDto,
} from '../dto/order.dto';

export interface Order extends CreateOrderDto {
  id: string;
  status: OrderStatus;
  purchase_units: PurchaseUnitDto[];
  payment_source?: PaymentSourceDto;
  application_context: ApplicationContextDto;
  create_time: string;
  update_time: string;
  intent: 'AUTHORIZE';
  authorization_id?: string;
  authorization_time?: string;
}

export const buildOrder = (id: string, payload: CreateOrderDto): Order => ({
  id,
  intent: payload.intent ?? 'AUTHORIZE',
  status: 'CREATED',
  purchase_units: payload.purchase_units,
  payment_source: payload.payment_source,
  application_context: payload.application_context,
  create_time: new Date().toISOString(),
  update_time: new Date().toISOString(),
});

