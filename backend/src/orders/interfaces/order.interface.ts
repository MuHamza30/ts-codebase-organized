export interface OrderResponse {
  id: string;
  status: string;
  intent: string;
  purchaseUnits: PurchaseUnit[];
  links: Link[];
  createTime?: string;
  updateTime?: string;
}

export interface PurchaseUnit {
  referenceId?: string;
  amount: {
    currencyCode: string;
    value: string;
  };
  items?: OrderItem[];
}

export interface OrderItem {
  name: string;
  unitAmount: {
    currencyCode: string;
    value: string;
  };
  quantity: string;
}

export interface Link {
  href: string;
  rel: string;
  method: string;
}

