import { Test, TestingModule } from '@nestjs/testing';
import { WalletPaymentsService } from './wallet-payments.service';

describe('WalletPaymentsService', () => {
  let service: WalletPaymentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletPaymentsService],
    }).compile();

    service = module.get<WalletPaymentsService>(WalletPaymentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
