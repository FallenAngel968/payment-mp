import { PartialType } from '@nestjs/mapped-types';
import { CreateWalletTransactionDto } from './create-wallet-transaction.dto';
import { IsBoolean } from 'class-validator';

export class UpdateWalletTransactionDto extends PartialType(
  CreateWalletTransactionDto,
) {
  @IsBoolean()
  status: boolean;
}
