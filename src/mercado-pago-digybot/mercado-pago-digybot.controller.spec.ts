import { Test, TestingModule } from '@nestjs/testing';
import { MercadoPagoDigybotController } from './mercado-pago-digybot.controller';
import { MercadoPagoDigybotService } from './mercado-pago-digybot.service';

describe('MercadoPagoDigybotController', () => {
  let controller: MercadoPagoDigybotController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MercadoPagoDigybotController],
      providers: [MercadoPagoDigybotService],
    }).compile();

    controller = module.get<MercadoPagoDigybotController>(MercadoPagoDigybotController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
