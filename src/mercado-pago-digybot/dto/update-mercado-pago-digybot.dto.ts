import { PartialType } from '@nestjs/mapped-types';
import { CreateMercadoPagoDigybotDto } from './create-mercado-pago-digybot.dto';

export class UpdateMercadoPagoDigybotDto extends PartialType(CreateMercadoPagoDigybotDto) {}
