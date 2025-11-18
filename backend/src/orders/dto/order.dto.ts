export type OrderStatus = 'CREATED' | 'APPROVED' | 'AUTHORIZED';

export interface MoneyDto {
  currency_code: string;
  value: string;
}

export interface PurchaseUnitItemDto {
  name: string;
  description?: string;
  sku?: string;
  quantity: string;
  unit_amount: MoneyDto;
}

export interface ShippingNameDto {
  full_name: string;
}

export interface ShippingAddressDto {
  address_line_1: string;
  address_line_2?: string;
  admin_area_2: string;
  admin_area_1: string;
  postal_code: string;
  country_code: string;
}

export interface ShippingDto {
  name?: ShippingNameDto;
  address: ShippingAddressDto;
}

export interface PurchaseUnitDto {
  reference_id: string;
  description?: string;
  amount: MoneyDto;
  items: PurchaseUnitItemDto[];
  shipping?: ShippingDto;
}

export interface ApplicationContextDto {
  return_url: string;
  cancel_url: string;
}

export type PaymentSourceType = 'CARD' | 'PAYPAL' | 'BANK';

export interface CardAttributesDto {
  brand: string;
  last_digits: string;
  expiry?: string;
}

export interface PaymentSourceDto {
  type: PaymentSourceType;
  payer_id?: string;
  card?: CardAttributesDto;
  description?: string;
}

export interface CreateOrderDto {
  intent?: 'AUTHORIZE';
  purchase_units: PurchaseUnitDto[];
  payment_source?: PaymentSourceDto;
  application_context: ApplicationContextDto;
}

export interface UpdateOrderDto {
  status?: OrderStatus;
  purchase_units?: PurchaseUnitDto[];
  shipping?: ShippingDto;
  application_context?: Partial<ApplicationContextDto>;
}


