export class AuthorizeOrderDto {
  paymentSource?: {
    card?: {
      number: string;
      expiry: string;
      securityCode: string;
      name?: string;
      billingAddress?: {
        addressLine1: string;
        adminArea2: string;
        adminArea1: string;
        postalCode: string;
        countryCode: string;
      };
    };
  };
}

