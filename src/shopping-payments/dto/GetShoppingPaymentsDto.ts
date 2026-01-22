import { IsOptional, IsString, IsEnum } from 'class-validator';

export class GetShoppingPaymentsDto {
  @IsString()
  @IsOptional()
  orderId?: string;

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

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;
}
