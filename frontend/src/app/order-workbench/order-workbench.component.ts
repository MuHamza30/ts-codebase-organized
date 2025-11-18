import { Component, OnInit } from '@angular/core';
import { Item } from '../models/item.model';
import { ItemService } from '../services/item.service';
import { OrderService } from '../services/order.service';
import {
  CreateOrderPayload,
  Order,
  Shipping,
} from '../models/order.model';
import { finalize } from 'rxjs';

interface OrderFormState {
  itemId: number | null;
  quantity: number;
  shippingName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode: string;
  returnUrl: string;
  cancelUrl: string;
}

@Component({
  selector: 'app-order-workbench',
  templateUrl: './order-workbench.component.html',
  styleUrls: ['./order-workbench.component.css'],
})
export class OrderWorkbenchComponent implements OnInit {
  items: Item[] = [];
  itemsLoading = false;
  itemsError: string | null = null;

  form: OrderFormState = {
    itemId: null,
    quantity: 1,
    shippingName: 'Demo Customer',
    addressLine1: '123 Innovation Way',
    addressLine2: '',
    city: 'San Jose',
    state: 'CA',
    postalCode: '95131',
    countryCode: 'US',
    returnUrl: 'https://example.com/return',
    cancelUrl: 'https://example.com/cancel',
  };

  order: Order | null = null;
  activeItemId: number | null = null;
  actionMessage: string | null = null;
  actionError: string | null = null;
  actionInProgress = false;
  logs: string[] = [];

  constructor(
    private itemService: ItemService,
    private orderService: OrderService,
  ) {}

  ngOnInit(): void {
    this.fetchItems();
  }

  get selectedItem(): Item | undefined {
    return this.items.find((item) => item.id === this.form.itemId);
  }

  get canMutateOrder(): boolean {
    return (
      !!this.order &&
      (this.order.status === 'CREATED' || this.order.status === 'APPROVED')
    );
  }

  fetchItems(): void {
    this.itemsLoading = true;
    this.itemsError = null;

    this.itemService
      .getItems()
      .pipe(
        finalize(() => {
          this.itemsLoading = false;
        }),
      )
      .subscribe({
        next: (items) => {
          this.items = items;
        },
        error: (error) => {
          console.error('Failed to load items', error);
          this.itemsError =
            'Unable to load items. Please refresh and try again.';
        },
      });
  }

  createOrder(): void {
    const validationError = this.validateCreateInputs();
    if (validationError) {
      this.setError(validationError);
      return;
    }

    const shipping = this.buildShippingFromForm();
    const item = this.selectedItem!;
    const quantity = Math.max(1, this.form.quantity);
    const purchaseUnitAmount = (item.price * quantity).toFixed(2);

    const payload: CreateOrderPayload = {
      purchase_units: [
        {
          reference_id: `PU-${item.id}`,
          description: item.description,
          amount: {
            currency_code: 'USD',
            value: purchaseUnitAmount,
          },
          items: [
            {
              name: item.name,
              description: item.description,
              quantity: quantity.toString(),
              unit_amount: {
                currency_code: 'USD',
                value: item.price.toFixed(2),
              },
            },
          ],
          shipping,
        },
      ],
      payment_source: {
        type: 'PAYPAL',
        payer_id: 'PAYER-DEMO-UI',
        description: 'UI demo source',
      },
      application_context: {
        return_url: this.form.returnUrl,
        cancel_url: this.form.cancelUrl,
      },
    };

    this.actionInProgress = true;
    this.orderService
      .createOrder(payload)
      .pipe(finalize(() => (this.actionInProgress = false)))
      .subscribe({
        next: (order) => {
          this.activeItemId = item.id;
          this.setOrder(order, 'Order created successfully.');
        },
        error: (error) => {
          console.error('Failed to create order', error);
          this.setError('Failed to create order.');
        },
      });
  }

  updateShipping(): void {
    if (!this.canMutateOrder || !this.order) {
      this.setError('Create an order before updating shipping.');
      return;
    }

    const shipping = this.buildShippingFromForm();
    this.performUpdate({ shipping }, 'Shipping updated.');
  }

  updateQuantity(): void {
    if (!this.canMutateOrder || !this.order) {
      this.setError('Create an order before updating quantity.');
      return;
    }

    const quantity = Math.max(1, this.form.quantity);
    const baseUnit = this.order.purchase_units[0];
    const unitPrice = this.getUnitPrice();
    const payload = {
      purchase_units: [
        {
          reference_id: baseUnit.reference_id,
          description: baseUnit.description,
          shipping: baseUnit.shipping,
          amount: {
            currency_code: baseUnit.amount.currency_code,
            value: (unitPrice * quantity).toFixed(2),
          },
          items: [
            {
              ...baseUnit.items[0],
              quantity: quantity.toString(),
              unit_amount: {
                currency_code: baseUnit.amount.currency_code,
                value: unitPrice.toFixed(2),
              },
            },
          ],
        },
      ],
    };

    this.performUpdate(payload, 'Quantity updated.');
  }

  markApproved(): void {
    if (!this.canMutateOrder || !this.order) {
      this.setError('Create an order before approving it.');
      return;
    }

    this.performUpdate({ status: 'APPROVED' }, 'Order marked as approved.');
  }

  authorizeOrder(): void {
    if (!this.order) {
      this.setError('Create an order before authorizing payment.');
      return;
    }

    this.actionInProgress = true;
    this.orderService
      .authorizeOrder(this.order.id)
      .pipe(finalize(() => (this.actionInProgress = false)))
      .subscribe({
        next: (order) => {
          this.setOrder(order, 'Payment authorized.');
        },
        error: (error) => {
          console.error('Failed to authorize order', error);
          this.setError('Authorization failed.');
        },
      });
  }

  private performUpdate(
    payload: Partial<CreateOrderPayload> & Record<string, unknown>,
    successMessage: string,
  ) {
    if (!this.order) {
      return;
    }

    this.actionInProgress = true;
    this.orderService
      .updateOrder(this.order.id, payload)
      .pipe(finalize(() => (this.actionInProgress = false)))
      .subscribe({
        next: (order) => {
          this.setOrder(order, successMessage);
        },
        error: (error) => {
          console.error('Failed to update order', error);
          this.setError('Update failed.');
        },
      });
  }

  private buildShippingFromForm(): Shipping {
    return {
      name: {
        full_name: this.form.shippingName.trim(),
      },
      address: {
        address_line_1: this.form.addressLine1.trim(),
        address_line_2: this.form.addressLine2.trim() || undefined,
        admin_area_2: this.form.city.trim(),
        admin_area_1: this.form.state.trim(),
        postal_code: this.form.postalCode.trim(),
        country_code: this.form.countryCode.trim().toUpperCase(),
      },
    };
  }

  private validateCreateInputs(): string | null {
    if (!this.form.itemId) {
      return 'Please select an item.';
    }

    if (this.form.quantity < 1) {
      return 'Quantity must be at least 1.';
    }

    if (!this.form.shippingName.trim()) {
      return 'Shipping name is required.';
    }

    if (!this.form.addressLine1.trim()) {
      return 'Address line 1 is required.';
    }

    if (!this.form.city.trim() || !this.form.state.trim()) {
      return 'City and state are required.';
    }

    if (!this.form.postalCode.trim() || !this.form.countryCode.trim()) {
      return 'Postal code and country code are required.';
    }

    if (!this.form.returnUrl.trim() || !this.form.cancelUrl.trim()) {
      return 'Return and cancel URLs are required.';
    }

    return null;
  }

  private setOrder(order: Order, message: string) {
    this.order = order;
    this.actionMessage = message;
    this.actionError = null;
    this.prependLog(message);
  }

  private setError(message: string) {
    this.actionMessage = null;
    this.actionError = message;
    this.prependLog(message);
  }

  private prependLog(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.logs = [`[${timestamp}] ${message}`, ...this.logs].slice(0, 10);
  }

  private getUnitPrice(): number {
    if (this.activeItemId) {
      const item = this.items.find((i) => i.id === this.activeItemId);
      if (item) {
        return item.price;
      }
    }

    const orderItem = this.order?.purchase_units[0]?.items[0];
    return orderItem ? parseFloat(orderItem.unit_amount.value) : 0;
  }
}

