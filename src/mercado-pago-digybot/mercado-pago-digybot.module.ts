import { Module } from '@nestjs/common';
import { MercadoPagoDigybotService } from './mercado-pago-digybot.service';
import { MercadoPagoDigybotController } from './mercado-pago-digybot.controller';

@Module({
  controllers: [MercadoPagoDigybotController],
  providers: [MercadoPagoDigybotService]
})
export class MercadoPagoDigybotModule {}
