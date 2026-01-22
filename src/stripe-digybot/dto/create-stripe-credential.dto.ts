import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateStripeCredentialDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  secretKey: string;

  @IsOptional()
  @IsString()
  publicKey: string;

  @IsOptional()
  @IsNumber()
  organizationId: number;

  @IsOptional()
  @IsString()
  webhookDigybot?: string;

  @IsOptional()
  @IsString()
  webhookSign?: string;
}
