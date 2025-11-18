import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PayPalService } from '../services/paypal.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutComponent implements OnInit {
  status: 'success' | 'cancel' | 'processing' = 'processing';
  orderId: string | null = null;
  orderDetails: any = null;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paypalService: PayPalService
  ) {}

  ngOnInit(): void {
    // Check URL path to determine if success or cancel
    const url = window.location.pathname;
    
    if (url.includes('/checkout/cancel')) {
      this.status = 'cancel';
      return;
    }

    if (url.includes('/checkout/success')) {
      this.handleSuccess();
    }
  }

  handleSuccess(): void {
    // Get order ID from URL parameters or sessionStorage
    this.route.queryParams.subscribe((params) => {
      // PayPal returns 'token' in query params, or we can use stored order ID
      const token = params['token'] || sessionStorage.getItem('paypal_order_id');
      
      if (!token) {
        this.error = 'Order ID not found';
        this.status = 'cancel';
        return;
      }

      this.orderId = token;
      // Step 2: Capture Order after buyer approval
      this.captureOrder(token);
    });
  }

  captureOrder(orderId: string): void {
    // Step 2: Capture Order
    this.paypalService.captureOrder(orderId).subscribe({
      next: (order) => {
        this.orderDetails = order;
        this.status = 'success';
        sessionStorage.removeItem('paypal_order_id');
      },
      error: (error) => {
        this.error = error.error?.message || 'Failed to capture payment';
        this.status = 'cancel';
        console.error('Error capturing order:', error);
      },
    });
  }

  getOrderDetails(): void {
    if (!this.orderId) {
      return;
    }

    // Step 3: Get Order Details
    this.paypalService.getOrder(this.orderId).subscribe({
      next: (order) => {
        this.orderDetails = order;
      },
      error: (error) => {
        this.error = error.error?.message || 'Failed to get order details';
        console.error('Error getting order:', error);
      },
    });
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}

