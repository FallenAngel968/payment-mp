import { Module } from '@nestjs/common';
import { MercadoPagoDigybotService } from './mercado-pago-digybot.service';
import { MercadoPagoDigybotController } from './mercado-pago-digybot.controller';
import { MercadoPagoDigybotConnectionService } from './mercado-pago-digybot-connection/mercado-pago-digybot-connection.service';

@Module({
  controllers: [MercadoPagoDigybotController],
  providers: [MercadoPagoDigybotService, MercadoPagoDigybotConnectionService],
  exports: [MercadoPagoDigybotService],
})
export class MercadoPagoDigybotModule {}
