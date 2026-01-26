import { Module } from '@nestjs/common';
import { MercadoPagoTestController } from './mercado-pago-test.controller';
import { MercadoPagoTestService } from './mercado-pago-test.service';

@Module({
  controllers: [MercadoPagoTestController],
  providers: [MercadoPagoTestService],
  exports: [MercadoPagoTestService],
})
export class MercadoPagoTestModule {}