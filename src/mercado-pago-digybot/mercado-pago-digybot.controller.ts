import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MercadoPagoDigybotService } from './mercado-pago-digybot.service';
import { CreateMercadoPagoDigybotDto } from './dto/create-mercado-pago-digybot.dto';
import { UpdateMercadoPagoDigybotDto } from './dto/update-mercado-pago-digybot.dto';

@Controller('mercado-pago-digybot')
export class MercadoPagoDigybotController {
  constructor(private readonly mercadoPagoDigybotService: MercadoPagoDigybotService) {}

  @Post()
  create(@Body() createMercadoPagoDigybotDto: CreateMercadoPagoDigybotDto) {
    return this.mercadoPagoDigybotService.create(createMercadoPagoDigybotDto);
  }

  @Get()
  findAll() {
    return this.mercadoPagoDigybotService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mercadoPagoDigybotService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMercadoPagoDigybotDto: UpdateMercadoPagoDigybotDto) {
    return this.mercadoPagoDigybotService.update(+id, updateMercadoPagoDigybotDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mercadoPagoDigybotService.remove(+id);
  }
}
