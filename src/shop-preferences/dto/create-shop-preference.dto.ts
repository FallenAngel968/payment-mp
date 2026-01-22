import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateShopPreferenceDto {
  @IsString()
  @IsNotEmpty()
  primaryColor: string;

  @IsString()
  @IsNotEmpty()
  secondaryColor: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @IsNotEmpty()
  currencyId: number;

  @IsNumber()
  @IsNotEmpty()
  shopLogoId: number;

  @IsString()
  @IsNotEmpty()
  lang: string;

  @IsNumber()
  @IsOptional()
  backgroundImageId: number;

  @IsString()
  @IsOptional()
  privacyPolicy: string;

  @IsString()
  @IsOptional()
  termsConditions: string;
}
