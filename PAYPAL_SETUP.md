# PayPal Checkout Flow Implementation

This document explains the PayPal checkout flow implementation.

## Overview

The checkout flow consists of three main steps:

1. **Create Order** - Creates a PayPal order with purchase details, payment source, and return/cancel URLs
2. **Capture Order** - Captures payment after buyer approval
3. **Get Order Details** - Retrieves order information using the order ID

## Backend Setup

### Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_API_URL=https://api.sandbox.paypal.com  # or https://api.paypal.com for production
FRONTEND_URL=http://localhost:4200
```

### API Endpoints

- `POST /paypal/create-order` - Creates a new PayPal order
  - Request body: `{ itemId: number, itemName: string, price: number, currency?: string }`
  - Returns: PayPal order object with approval URL

- `POST /paypal/capture-order/:orderId` - Captures a PayPal order
  - Returns: Captured order details

- `GET /paypal/order/:orderId` - Gets order details
  - Returns: Order information

## Frontend Flow

1. User clicks "Buy Now" button on an item
2. Frontend calls `createOrder()` which creates a PayPal order
3. User is redirected to PayPal approval page
4. After approval, PayPal redirects to `/checkout/success`
5. Frontend automatically captures the order
6. Order details are displayed to the user

## Testing

1. Get PayPal sandbox credentials from [PayPal Developer Dashboard](https://developer.paypal.com/)
2. Set up environment variables in the backend
3. Start the backend: `cd backend && npm run start:dev`
4. Start the frontend: `cd frontend && npm start`
5. Click "Buy Now" on any item to test the flow

## Notes

- The implementation uses PayPal sandbox by default
- For production, update `PAYPAL_API_URL` to `https://api.paypal.com`
- Make sure CORS is properly configured (already set up in `main.ts`)

