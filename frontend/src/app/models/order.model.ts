export type OrderStatus = 'CREATED' | 'APPROVED' | 'AUTHORIZED';

export interface Money {
  currency_code: string;
  value: string;
}

export interface PurchaseUnitItem {
  name: string;
  description?: string;
  quantity: string;
  unit_amount: Money;
}

export interface ShippingAddress {
  address_line_1: string;
  address_line_2?: string;
  admin_area_2: string;
  admin_area_1: string;
  postal_code: string;
  country_code: string;
}

export interface ShippingName {
  full_name: string;
}

export interface Shipping {
  name?: ShippingName;
  address: ShippingAddress;
}

export interface PurchaseUnit {
  reference_id: string;
  description?: string;
  amount: Money;
  items: PurchaseUnitItem[];
  shipping?: Shipping;
}

export interface ApplicationContext {
  return_url: string;
  cancel_url: string;
}

export interface PaymentSource {
  type: 'PAYPAL' | 'CARD' | 'BANK';
  payer_id?: string;
  description?: string;
}

export interface Order {
  id: string;
  status: OrderStatus;
  purchase_units: PurchaseUnit[];
  application_context: ApplicationContext;
  payment_source?: PaymentSource;
  create_time: string;
  update_time: string;
  authorization_id?: string;
}

export interface CreateOrderPayload {
  purchase_units: PurchaseUnit[];
  payment_source?: PaymentSource;
  application_context: ApplicationContext;
}

export interface UpdateOrderPayload {
  status?: OrderStatus;
  purchase_units?: PurchaseUnit[];
  shipping?: Shipping;
  application_context?: Partial<ApplicationContext>;
}

