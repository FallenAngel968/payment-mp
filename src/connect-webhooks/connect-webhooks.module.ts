import { Module } from '@nestjs/common';
import { ConnectWebhooksService } from './connect-webhooks.service';
import { ConnectWebhooksController } from './connect-webhooks.controller';

@Module({
  controllers: [ConnectWebhooksController],
  providers: [ConnectWebhooksService],
})
export class ConnectWebhooksModule {}
