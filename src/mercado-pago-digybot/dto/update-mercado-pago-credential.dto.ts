import { PartialType } from '@nestjs/mapped-types';
import { CreateMercadoPagoCredentialDto } from './create-mercado-pago-credential.dto';

export class UpdateMercadoPagoCredentialDto extends PartialType(
  CreateMercadoPagoCredentialDto,
) {}
