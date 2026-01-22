import { PartialType } from '@nestjs/mapped-types';
import { CreateStripeCredentialDto } from './create-stripe-credential.dto';

export class UpdateStripeCredentialDto extends PartialType(
  CreateStripeCredentialDto,
) {}
