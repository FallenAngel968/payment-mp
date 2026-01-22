import { Controller, Post, Body, Param } from '@nestjs/common';
import { WebhookDigybotPaymentsService } from './webhook-digybot-payments.service';

@Controller('webhook-digybot-payments')
export class WebhookDigybotPaymentsController {
  constructor(
    private readonly webhookDigybotPaymentsService: WebhookDigybotPaymentsService,
  ) {}

  @Post(':identifier')
  async recibeEvents(
    @Param('identifier') identifier: string,
    @Body() data: any,
  ) {
    // Procesar el webhook con el identificador dinámico
    return this.webhookDigybotPaymentsService.recibeEvents(identifier, data);
  }
}
