export class CreateOrderDto {
  itemId: number;
  itemName: string;
  price: number;
  currency?: string;
}

