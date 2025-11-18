export class PurchaseUnitItemDto {
  name: string;
  unitAmount: {
    currencyCode: string;
    value: string;
  };
  quantity: string;
}

export class PurchaseUnitDto {
  amount: {
    currencyCode: string;
    value: string;
  };
  items?: PurchaseUnitItemDto[];
  referenceId?: string;
}

export class ApplicationContextDto {
  returnUrl: string;
  cancelUrl: string;
  brandName?: string;
  locale?: string;
  landingPage?: string;
  shippingPreference?: string;
  userAction?: string;
}

export class CreateOrderDto {
  intent: 'AUTHORIZE' | 'CAPTURE';
  purchaseUnits: PurchaseUnitDto[];
  applicationContext?: ApplicationContextDto;
}

