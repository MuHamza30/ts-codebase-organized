import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { Item } from '../models/item.model';
import { ItemService } from '../services/item.service';
import { PayPalService } from '../services/paypal.service';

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
  processing = false;

  constructor(
    private itemService: ItemService,
    private paypalService: PayPalService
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
    if (!this.item || this.processing) {
      return;
    }

    this.processing = true;
    this.error = null;

    // Step 1: Create Order
    this.paypalService
      .createOrder({
        itemId: this.item.id,
        itemName: this.item.name,
        price: this.item.price,
        currency: 'USD',
      })
      .subscribe({
        next: (order) => {
          // Find the approval URL from the links array
          const approvalLink = order.links.find(
            (link) => link.rel === 'approve'
          );

          if (approvalLink) {
            // Store order ID for later use (capture)
            sessionStorage.setItem('paypal_order_id', order.id);
            
            // Redirect to PayPal approval URL
            window.location.href = approvalLink.href;
          } else {
            this.error = 'Failed to get PayPal approval URL';
            this.processing = false;
          }
        },
        error: (error) => {
          this.error =
            error.error?.message ||
            'Failed to create PayPal order. Please try again.';
          this.processing = false;
          console.error('Error creating PayPal order:', error);
        },
      });
  }
}

