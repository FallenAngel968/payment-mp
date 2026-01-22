import { PartialType } from '@nestjs/mapped-types';
import { CreateStripeDigybotDto } from './create-stripe-digybot.dto';

export class UpdateStripeDigybotDto extends PartialType(
  CreateStripeDigybotDto,
) {}
