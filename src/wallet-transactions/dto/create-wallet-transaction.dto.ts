import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateWalletTransactionDto {
  @IsNumber()
  walletProductId: number;

  @IsString()
  @IsOptional()
  description: string;
}

export class CreateSPEIPurchaseDto {
  @IsNumber()
  amount: number;

  @IsNumber()
  voucherFileId: number;

  @IsString()
  @IsOptional()
  description: string;
}
