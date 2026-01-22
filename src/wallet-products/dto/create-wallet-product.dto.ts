import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateWalletProductDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsNumber()
  amount: number;

  @IsNumber()
  currencyId: number;

  @IsNumber()
  coins: number;

  @IsNumber()
  @IsOptional()
  discountId: number;

  @IsString()
  @IsOptional()
  imageUrl: string;
}
