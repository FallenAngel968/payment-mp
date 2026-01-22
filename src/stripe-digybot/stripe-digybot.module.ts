import { Module } from '@nestjs/common';
import { StripeDigybotService } from './stripe-digybot.service';
import { StripeDigybotController } from './stripe-digybot.controller';
import { StripeDigybotConectionService } from './stripe-digybot-conection/stripe-digybot-conection.service';

@Module({
  controllers: [StripeDigybotController],
  providers: [StripeDigybotService, StripeDigybotConectionService],
  exports: [StripeDigybotService],
})
export class StripeDigybotModule {}
