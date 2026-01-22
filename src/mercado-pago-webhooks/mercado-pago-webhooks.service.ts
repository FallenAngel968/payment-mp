import { Injectable } from '@nestjs/common';
import { CreateMercadoPagoWebhookDto } from './dto/create-mercado-pago-webhook.dto';
import { UpdateMercadoPagoWebhookDto } from './dto/update-mercado-pago-webhook.dto';

@Injectable()
export class MercadoPagoWebhooksService {
  create(createMercadoPagoWebhookDto: CreateMercadoPagoWebhookDto) {
    return 'This action adds a new mercadoPagoWebhook';
  }

  findAll() {
    return `This action returns all mercadoPagoWebhooks`;
  }

  findOne(id: number) {
    return `This action returns a #${id} mercadoPagoWebhook`;
  }

  update(id: number, updateMercadoPagoWebhookDto: UpdateMercadoPagoWebhookDto) {
    return `This action updates a #${id} mercadoPagoWebhook`;
  }

  remove(id: number) {
    return `This action removes a #${id} mercadoPagoWebhook`;
  }
}
