import { PartialType } from '@nestjs/mapped-types';
import { CreateWalletProductDto } from './create-wallet-product.dto';
import { IsBoolean } from 'class-validator';

export class UpdateWalletProductDto extends PartialType(
  CreateWalletProductDto,
) {
  @IsBoolean()
  active: boolean;
}
