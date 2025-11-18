import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested, IsEnum, IsUrl, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class MoneyDto {
  @IsString()
  @IsNotEmpty()
  currencyCode: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}

export class CreateOrderItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsObject()
  @ValidateNested()
  @Type(() => MoneyDto)
  unitAmount: MoneyDto;

  @IsString()
  @IsNotEmpty()
  quantity: string;
}

export class CreateOrderPurchaseUnitDto {
  @IsObject()
  @ValidateNested()
  @Type(() => MoneyDto)
  amount: MoneyDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items?: CreateOrderItemDto[];
}

export class ApplicationContextDto {
  @IsOptional()
  @IsUrl()
  returnUrl?: string;

  @IsOptional()
  @IsUrl()
  cancelUrl?: string;
}

export class CreateOrderDto {
  @IsEnum(['CAPTURE', 'AUTHORIZE'])
  intent: 'CAPTURE' | 'AUTHORIZE';

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderPurchaseUnitDto)
  purchaseUnits: CreateOrderPurchaseUnitDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ApplicationContextDto)
  applicationContext?: ApplicationContextDto;
}

