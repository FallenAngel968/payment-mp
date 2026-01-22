import { Module } from '@nestjs/common';
import { WalletProductsService } from './wallet-products.service';
import { WalletProductsController } from './wallet-products.controller';

@Module({
  controllers: [WalletProductsController],
  providers: [WalletProductsService],
})
export class WalletProductsModule {}
