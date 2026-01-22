import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetOrdersDto {
  @IsString()
  @IsOptional()
  orgId: number;

  @IsString()
  @IsOptional()
  startDate: string;

  @IsString()
  @IsOptional()
  endDate: string;

  @IsOptional()
  @IsNumber()
  idShoppingStatus: number;
}
