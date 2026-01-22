import { Module } from '@nestjs/common';
import { WebhookDigybotPaymentsService } from './webhook-digybot-payments.service';
import { WebhookDigybotPaymentsController } from './webhook-digybot-payments.controller';
import { StripeDigybotModule } from 'src/stripe-digybot/stripe-digybot.module';
import { ECommerceModule } from 'src/e-commerce/e-commerce.module';

@Module({
  imports: [StripeDigybotModule],
  controllers: [WebhookDigybotPaymentsController],
  providers: [WebhookDigybotPaymentsService],
  exports: [WebhookDigybotPaymentsService],
})
export class WebhookDigybotPaymentsModule {}
