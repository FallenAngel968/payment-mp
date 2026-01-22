import { Module } from '@nestjs/common';
import { MercadoPagoWebhooksService } from './mercado-pago-webhooks.service';
import { MercadoPagoWebhooksController } from './mercado-pago-webhooks.controller';

@Module({
  controllers: [MercadoPagoWebhooksController],
  providers: [MercadoPagoWebhooksService]
})
export class MercadoPagoWebhooksModule {}
