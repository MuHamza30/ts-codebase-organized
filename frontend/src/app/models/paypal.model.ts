export interface CreateOrderRequest {
  itemId: number;
  itemName: string;
  price: number;
  currency?: string;
}

export interface PayPalOrder {
  id: string;
  status: string;
  links: Array<{
    href: string;
    rel: string;
    method: string;
  }>;
  [key: string]: any;
}

