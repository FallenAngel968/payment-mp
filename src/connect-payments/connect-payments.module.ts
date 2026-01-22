import { Module } from '@nestjs/common';
import { ConnectPaymentsService } from './connect-payments.service';
import { ConnectPaymentsController } from './connect-payments.controller';

@Module({
  controllers: [ConnectPaymentsController],
  providers: [ConnectPaymentsService],
})
export class ConnectPaymentsModule {}
