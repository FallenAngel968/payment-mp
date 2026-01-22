import { Body, Controller, Post, RawBodyRequest, Req } from '@nestjs/common';
import { ConnectWebhooksService } from './connect-webhooks.service';

@Controller('connect-webhooks')
export class ConnectWebhooksController {
  constructor(
    private readonly connectWebhooksService: ConnectWebhooksService,
  ) {}

  @Post()
  connectWebhooks(@Req() req, @Body() body: any) {
    // const signature = req.headers["stripe-signature"];
    return this.connectWebhooksService.connectWebhooks();
  }

  @Post('/webhook-received')
  webhooksReceived(@Req() req: RawBodyRequest<Request>, @Body() body: any) {
    const signature = req.headers['stripe-signature'];
    const rawBody = req.rawBody;
    return this.connectWebhooksService.webhooks(rawBody, body, signature);
  }
}
