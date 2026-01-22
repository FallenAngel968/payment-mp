import { PartialType } from '@nestjs/mapped-types';
import { CreateMercadoPagoWebhookDto } from './create-mercado-pago-webhook.dto';

export class UpdateMercadoPagoWebhookDto extends PartialType(CreateMercadoPagoWebhookDto) {}
