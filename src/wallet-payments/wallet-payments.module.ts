import { Module } from '@nestjs/common';
import { WalletPaymentsService } from './wallet-payments.service';
import { WalletPaymentsController } from './wallet-payments.controller';

@Module({
  controllers: [WalletPaymentsController],
  providers: [WalletPaymentsService],
})
export class WalletPaymentsModule {}
