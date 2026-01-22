import { Test, TestingModule } from '@nestjs/testing';
import { MercadoPagoDigybotConnectionService } from './mercado-pago-digybot-connection.service';

describe('MercadoPagoDigybotConnectionService', () => {
  let service: MercadoPagoDigybotConnectionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MercadoPagoDigybotConnectionService],
    }).compile();

    service = module.get<MercadoPagoDigybotConnectionService>(MercadoPagoDigybotConnectionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
