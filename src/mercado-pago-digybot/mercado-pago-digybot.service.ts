import { Injectable } from '@nestjs/common';
import { CreateMercadoPagoDigybotDto } from './dto/create-mercado-pago-digybot.dto';
import { UpdateMercadoPagoDigybotDto } from './dto/update-mercado-pago-digybot.dto';

@Injectable()
export class MercadoPagoDigybotService {
  create(createMercadoPagoDigybotDto: CreateMercadoPagoDigybotDto) {
    return 'This action adds a new mercadoPagoDigybot';
  }

  findAll() {
    return `This action returns all mercadoPagoDigybot`;
  }

  findOne(id: number) {
    return `This action returns a #${id} mercadoPagoDigybot`;
  }

  update(id: number, updateMercadoPagoDigybotDto: UpdateMercadoPagoDigybotDto) {
    return `This action updates a #${id} mercadoPagoDigybot`;
  }

  remove(id: number) {
    return `This action removes a #${id} mercadoPagoDigybot`;
  }
}
