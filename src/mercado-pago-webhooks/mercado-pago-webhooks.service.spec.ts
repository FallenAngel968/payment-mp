import { Test, TestingModule } from '@nestjs/testing';
import { MercadoPagoWebhooksService } from './mercado-pago-webhooks.service';

describe('MercadoPagoWebhooksService', () => {
  let service: MercadoPagoWebhooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MercadoPagoWebhooksService],
    }).compile();

    service = module.get<MercadoPagoWebhooksService>(MercadoPagoWebhooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
