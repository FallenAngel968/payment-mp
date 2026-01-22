import { PartialType } from '@nestjs/mapped-types';
import { CreateWebhookDigybotPaymentDto } from './create-webhook-digybot-payment.dto';

export class UpdateWebhookDigybotPaymentDto extends PartialType(
  CreateWebhookDigybotPaymentDto,
) {}
