import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsEnum,
  IsDateString,
} from 'class-validator';

export class CreateShoppingPaymentDto {
  @IsNumber()
  @IsNotEmpty()
  orderId: number;

  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsEnum([
    'pending',
    'to_review',
    'completed',
    'failed',
    'cancelled',
    'refunded',
  ])
  @IsOptional()
  status?: string;

  @IsEnum([
    'credit_card',
    'debit_card',
    'paypal',
    'stripe',
    'cash',
    'transfer',
    'other',
  ])
  @IsOptional()
  paymentMethod?: string;

  @IsString()
  @IsOptional()
  transactionId?: string;

  @IsDateString()
  @IsOptional()
  paymentDate?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsOptional()
  metadata?: object;
}
