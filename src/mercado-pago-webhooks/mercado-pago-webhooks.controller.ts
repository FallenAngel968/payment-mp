import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MercadoPagoWebhooksService } from './mercado-pago-webhooks.service';
import { CreateMercadoPagoWebhookDto } from './dto/create-mercado-pago-webhook.dto';
import { UpdateMercadoPagoWebhookDto } from './dto/update-mercado-pago-webhook.dto';

@Controller('mercado-pago-webhooks')
export class MercadoPagoWebhooksController {
  constructor(private readonly mercadoPagoWebhooksService: MercadoPagoWebhooksService) {}

  @Post()
  create(@Body() createMercadoPagoWebhookDto: CreateMercadoPagoWebhookDto) {
    return this.mercadoPagoWebhooksService.create(createMercadoPagoWebhookDto);
  }

}
