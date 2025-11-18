import { IsString, IsNotEmpty } from 'class-validator';

export class AuthorizeOrderDto {
  @IsString()
  @IsNotEmpty()
  orderId: string;
}

