import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { Item } from '../models/item.model';
import { ItemService } from '../services/item.service';
import {
  CreateOrderRequest,
  Order,
  PaymentSource,
  PurchaseUnit,
} from '../models/order.model';
import { OrderService } from '../services/order.service';

@Component({
  selector: 'app-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.css'],
})
export class ItemDetailsComponent implements OnInit, OnChanges {
  @Input() itemId: number | null = null;
  item: Item | null = null;
  loading = false;
  error: string | null = null;
  order: Order | null = null;
  orderMessage: string | null = null;
  orderError: string | null = null;
  isCreatingOrder = false;
  isAuthorizingOrder = false;

  constructor(
    private itemService: ItemService,
    private orderService: OrderService,
  ) {}

  ngOnInit(): void {
    if (this.itemId) {
      this.loadItem(this.itemId);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['itemId'] && this.itemId) {
      this.loadItem(this.itemId);
    } else if (!this.itemId) {
      this.item = null;
      this.error = null;
      this.resetOrderState();
    }
  }

  loadItem(id: number): void {
    this.loading = true;
    this.error = null;
    this.item = null;
    this.resetOrderState();

    this.itemService.getItemById(id).subscribe({
      next: (item) => {
        this.item = item;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load item details. Please try again.';
        this.loading = false;
        console.error('Error loading item:', error);
      },
    });
  }

  buyNow(): void {
    if (!this.item || this.isCreatingOrder || this.isAuthorizingOrder) {
      return;
    }

    this.orderError = null;
    this.orderMessage = null;
    this.order = null;
    this.isCreatingOrder = true;

    const payload = this.buildOrderPayload(this.item);

    this.orderService.createOrder(payload).subscribe({
      next: (order) => {
        this.order = order;
        this.isCreatingOrder = false;
        this.orderMessage = 'Order created successfully. Authorizing payment...';

        if (order.status === 'AUTHORIZED') {
          this.orderMessage = 'Order already authorized.';
          return;
        }

        this.authorizeOrder(order.id);
      },
      error: (error) => {
        this.orderError =
          'Failed to create the order. Please try again in a moment.';
        this.isCreatingOrder = false;
        console.error('Order creation error:', error);
      },
    });
  }

  private authorizeOrder(orderId: string): void {
    this.isAuthorizingOrder = true;

    this.orderService.authorizeOrder(orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.isAuthorizingOrder = false;
        this.orderMessage = 'Payment authorized successfully.';
      },
      error: (error) => {
        this.orderError =
          'Order was created but authorization failed. Please try again.';
        this.isAuthorizingOrder = false;
        console.error('Order authorization error:', error);
      },
    });
  }

  private buildOrderPayload(item: Item): CreateOrderRequest {
    const reference_id = `PU-${item.id}`;
    const amount = {
      currency_code: 'USD',
      value: item.price.toFixed(2),
    };

    const purchaseUnit: PurchaseUnit = {
      reference_id,
      description: item.description,
      amount,
      items: [
        {
          name: item.name,
          description: item.description,
          quantity: '1',
          unit_amount: amount,
        },
      ],
      shipping: {
        name: { full_name: 'Demo Customer' },
        address: {
          address_line_1: '123 Demo Street',
          admin_area_2: 'San Jose',
          admin_area_1: 'CA',
          postal_code: '95131',
          country_code: 'US',
        },
      },
    };

    const payment_source: PaymentSource = {
      type: 'CARD',
      card: {
        brand: 'VISA',
        last_digits: '1111',
        expiry: '2030-12',
      },
      description: `Demo card for ${item.name}`,
    };

    return {
      intent: 'AUTHORIZE',
      purchase_units: [purchaseUnit],
      payment_source,
      application_context: {
        return_url: this.getAppUrl('/checkout/success'),
        cancel_url: this.getAppUrl('/checkout/cancel'),
      },
    };
  }

  private getAppUrl(path: string): string {
    if (typeof window === 'undefined') {
      return `http://localhost:4200${path}`;
    }

    return `${window.location.origin}${path}`;
  }

  private resetOrderState(): void {
    this.order = null;
    this.orderMessage = null;
    this.orderError = null;
    this.isCreatingOrder = false;
    this.isAuthorizingOrder = false;
  }
}

