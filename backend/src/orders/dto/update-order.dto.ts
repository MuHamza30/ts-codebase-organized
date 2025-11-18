export class AddressDto {
  addressLine1: string;
  addressLine2?: string;
  adminArea2: string;
  adminArea1: string;
  postalCode: string;
  countryCode: string;
}

export class ShippingAddressDto {
  address: AddressDto;
}

export class PatchOperationDto {
  op: 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';
  path: string;
  value?: any;
  from?: string;
}

export class UpdateOrderDto {
  operations: PatchOperationDto[];
}

