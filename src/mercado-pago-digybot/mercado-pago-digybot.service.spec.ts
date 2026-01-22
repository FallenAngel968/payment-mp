import { Test, TestingModule } from '@nestjs/testing';
import { MercadoPagoDigybotService } from './mercado-pago-digybot.service';

describe('MercadoPagoDigybotService', () => {
  let service: MercadoPagoDigybotService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MercadoPagoDigybotService],
    }).compile();

    service = module.get<MercadoPagoDigybotService>(MercadoPagoDigybotService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
