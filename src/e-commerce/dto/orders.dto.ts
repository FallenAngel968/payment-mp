import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';

export class NewOrderDto {
  @IsNumber()
  ticketId: number;

  @IsOptional()
  @IsNumber()
  whatsappId: number;

  @IsOptional()
  @IsBoolean()
  addFrecuentProducts: boolean;

  @IsOptional()
  @IsNumber()
  currencyId: number;
}

export class ProductsDto {
  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @IsNotEmpty()
  @IsNumber()
  price: number;
}

export class AddressDto {
  @IsString()
  @IsOptional()
  city: string;

  @IsString()
  @IsOptional()
  country: string;

  @IsString()
  @IsOptional()
  postalCode: string;

  @IsString()
  @IsOptional()
  recipientName: string;

  @IsString()
  @IsOptional()
  state: string;

  @IsString()
  @IsOptional()
  street: string;
}

export class AddProductsDto {
  @IsNumber()
  orderId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductsDto)
  products: ProductsDto[];

  @IsOptional()
  @IsBoolean()
  isCompleted: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;
}

export class FrecuentProductDto {
  @IsNotEmpty()
  @IsNumber()
  productId: number;

  @IsNotEmpty()
  @IsNumber()
  quantity: number;
}

export class FrecuentProductsDto {
  @IsNumber()
  contactId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FrecuentProductDto)
  products: FrecuentProductDto[];
}
