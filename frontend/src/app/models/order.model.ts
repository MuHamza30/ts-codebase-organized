export type OrderStatus = 'CREATED' | 'APPROVED' | 'AUTHORIZED';

export interface Money {
  currency_code: string;
  value: string;
}

export interface PurchaseUnitItem {
  name: string;
  description?: string;
  sku?: string;
  quantity: string;
  unit_amount: Money;
}

export interface ShippingName {
  full_name: string;
}

export interface ShippingAddress {
  address_line_1: string;
  address_line_2?: string;
  admin_area_2: string;
  admin_area_1: string;
  postal_code: string;
  country_code: string;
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

export type PaymentSourceType = 'CARD' | 'PAYPAL' | 'BANK';

export interface CardAttributes {
  brand: string;
  last_digits: string;
  expiry?: string;
}

export interface PaymentSource {
  type: PaymentSourceType;
  payer_id?: string;
  card?: CardAttributes;
  description?: string;
}

export interface CreateOrderRequest {
  intent?: 'AUTHORIZE';
  purchase_units: PurchaseUnit[];
  payment_source?: PaymentSource;
  application_context: ApplicationContext;
}

export interface Order extends CreateOrderRequest {
  id: string;
  status: OrderStatus;
  create_time: string;
  update_time: string;
  authorization_id?: string;
  authorization_time?: string;
}


