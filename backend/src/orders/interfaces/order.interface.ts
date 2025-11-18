export interface OrderResponse {
  id: string;
  status: 'CREATED' | 'SAVED' | 'APPROVED' | 'VOIDED' | 'COMPLETED';
  intent: 'CAPTURE' | 'AUTHORIZE';
  purchaseUnits: PurchaseUnit[];
  payer?: Payer;
  createTime?: string;
  updateTime?: string;
  links?: Link[];
}

export interface PurchaseUnit {
  referenceId?: string;
  amount: {
    currencyCode: string;
    value: string;
    breakdown?: {
      itemTotal?: {
        currencyCode: string;
        value: string;
      };
      shipping?: {
        currencyCode: string;
        value: string;
      };
      handling?: {
        currencyCode: string;
        value: string;
      };
      taxTotal?: {
        currencyCode: string;
        value: string;
      };
      shippingDiscount?: {
        currencyCode: string;
        value: string;
      };
      discount?: {
        currencyCode: string;
        value: string;
      };
    };
  };
  payee?: {
    emailAddress?: string;
    merchantId?: string;
  };
  description?: string;
  customId?: string;
  invoiceId?: string;
  softDescriptor?: string;
  items?: OrderItem[];
  shipping?: Shipping;
  payments?: {
    authorizations?: Authorization[];
    captures?: Capture[];
    refunds?: Refund[];
  };
}

export interface OrderItem {
  name: string;
  unitAmount: {
    currencyCode: string;
    value: string;
  };
  tax?: {
    currencyCode: string;
    value: string;
  };
  quantity: string;
  description?: string;
  sku?: string;
  category?: string;
}

export interface Shipping {
  name?: {
    fullName?: string;
  };
  address?: Address;
  method?: string;
  phoneNumber?: string;
}

export interface Address {
  addressLine1: string;
  addressLine2?: string;
  adminArea2: string;
  adminArea1: string;
  postalCode: string;
  countryCode: string;
}

export interface Payer {
  name?: {
    givenName?: string;
    surname?: string;
  };
  emailAddress?: string;
  payerId?: string;
  phone?: {
    phoneNumber?: {
      nationalNumber?: string;
    };
    phoneType?: string;
  };
  birthDate?: string;
  taxInfo?: {
    taxId?: string;
    taxIdType?: string;
  };
  address?: Address;
}

export interface Link {
  href: string;
  rel: string;
  method?: string;
}

export interface Authorization {
  id: string;
  status: string;
  amount: {
    currencyCode: string;
    value: string;
  };
  createTime?: string;
  updateTime?: string;
}

export interface Capture {
  id: string;
  status: string;
  amount: {
    currencyCode: string;
    value: string;
  };
  createTime?: string;
  updateTime?: string;
}

export interface Refund {
  id: string;
  status: string;
  amount: {
    currencyCode: string;
    value: string;
  };
  createTime?: string;
  updateTime?: string;
}

