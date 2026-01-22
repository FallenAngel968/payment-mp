import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
  IsDateString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderProductDto {
  @IsNumber()
  @IsNotEmpty()
  productId: number;

  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @IsNumber()
  @IsNotEmpty()
  price: number;

  @IsString()
  @IsOptional()
  variantGroupId?: string;

  @IsString()
  @IsOptional()
  variantValue?: string;
}

export class CreateOrderDto {
  @IsNumber()
  @IsOptional()
  orgId?: number;

  @IsNumber()
  @IsOptional()
  contactId?: number;

  @IsNumber()
  @IsOptional()
  statusId?: number;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsNumber()
  @IsOptional()
  accountId?: number;

  @IsNumber()
  @IsOptional()
  idStripeCredential?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderProductDto)
  products: CreateOrderProductDto[];

  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  currencyId: number;
}
