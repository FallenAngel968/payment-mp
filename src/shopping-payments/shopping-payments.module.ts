import { Module } from '@nestjs/common';
import { ShoppingPaymentsController } from './shopping-payments.controller';
import { ShoppingPaymentsService } from './shopping-payments.service';

@Module({
  controllers: [ShoppingPaymentsController],
  providers: [ShoppingPaymentsService],
  exports: [ShoppingPaymentsService],
})
export class ShoppingPaymentsModule {}
