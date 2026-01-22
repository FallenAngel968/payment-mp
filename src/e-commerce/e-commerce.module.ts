import { Module } from '@nestjs/common';
import { ECommerceService } from './e-commerce.service';
import { ECommerceController } from './e-commerce.controller';
import { SharedModule } from 'src/shared/shared.module';
import { FrecuentProductsService } from './frecuent-products.service';
import { EComeerceOrdersController } from './e-comeerce-orders/e-comeerce-orders.controller';
import { EComeerceOrdersService } from './e-comeerce-orders/e-comeerce-orders.service';
import { StripeDigybotModule } from 'src/stripe-digybot/stripe-digybot.module';
import { SuscriptionsModule } from './suscriptions/suscriptions.module';
import { WebhookDigybotPaymentsModule } from '../webhook-digybot-payments/webhook-digybot-payments.module';
import { EComeerceOrdersVSLController } from './e-comeerce-orders/e-comeerce-orders-vls.controller';

@Module({
  imports: [SharedModule, StripeDigybotModule, SuscriptionsModule, WebhookDigybotPaymentsModule],
  controllers: [ECommerceController, EComeerceOrdersController, EComeerceOrdersVSLController],
  providers: [
    ECommerceService,
    FrecuentProductsService,
    EComeerceOrdersService,
  ],
})
export class ECommerceModule {}
