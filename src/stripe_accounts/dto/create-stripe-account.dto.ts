import { IsNumber, IsString } from 'class-validator';

export class CreateAccountDto {
  @IsString()
  type: string;

  @IsString()
  country: string;
}

export class UpdateAccountDto {
  @IsString()
  email: string;

  @IsString()
  default_currency: string;
}

export class MakePaymentDto {
  @IsNumber()
  idPreloadedFile: number;

  @IsString()
  phone: string;
}
