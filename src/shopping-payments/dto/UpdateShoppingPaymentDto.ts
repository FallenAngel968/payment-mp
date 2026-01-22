import {
  IsOptional,
  IsEnum,
  IsDateString,
  IsJSON,
  IsString,
  IsNumber,
} from 'class-validator';

export class UpdateShoppingPaymentDto {
  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  @IsEnum([
    'pending',
    'to_review',
    'completed',
    'failed',
    'cancelled',
    'refunded',
  ])
  status?: string;

  @IsOptional()
  @IsEnum([
    'credit_card',
    'debit_card',
    'paypal',
    'stripe',
    'cash',
    'transfer',
    'other',
  ])
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @IsOptional()
  @IsDateString()
  paymentExpirationDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsJSON()
  metadata?: object;
}
