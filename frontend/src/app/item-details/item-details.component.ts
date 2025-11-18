import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { Item } from '../models/item.model';
import { ItemService } from '../services/item.service';
import { OrderService } from '../services/order.service';
import { Shipping } from '../models/order.model';
import { switchMap, tap } from 'rxjs';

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
  orderProcessing = false;
  orderStatus: string | null = null;
  orderError: string | null = null;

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
    }
  }

  loadItem(id: number): void {
    this.loading = true;
    this.error = null;
    this.item = null;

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
    if (!this.item || this.orderProcessing) {
      return;
    }

    const shipping = this.buildDemoShipping();

    this.orderProcessing = true;
    this.orderStatus = 'Creating your order...';
    this.orderError = null;

    this.orderService
      .createOrderForItem(this.item, shipping)
      .pipe(
        tap((order) => {
          this.orderStatus = `Order ${order.id} created. Updating shipping...`;
        }),
        switchMap((order) =>
          this.orderService.updateOrder(order.id, { shipping }),
        ),
        tap((order) => {
          this.orderStatus = `Order ${order.id} updated. Authorizing payment...`;
        }),
        switchMap((order) => this.orderService.authorizeOrder(order.id)),
      )
      .subscribe({
        next: (order) => {
          this.orderProcessing = false;
          this.orderStatus = `Order ${order.id} authorized! Confirmation #${order.authorization_id}`;
        },
        error: (err) => {
          console.error('Order processing failed', err);
          this.orderProcessing = false;
          this.orderStatus = null;
          this.orderError =
            'We could not complete your order. Please try again.';
        },
      });
  }

  private buildDemoShipping(): Shipping {
    return {
      name: {
        full_name: 'Demo Customer',
      },
      address: {
        address_line_1: '123 Innovation Way',
        admin_area_2: 'San Jose',
        admin_area_1: 'CA',
        postal_code: '95131',
        country_code: 'US',
      },
    };
  }
}

