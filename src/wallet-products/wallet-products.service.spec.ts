import { Test, TestingModule } from '@nestjs/testing';
import { WalletProductsService } from './wallet-products.service';

describe('WalletProductsService', () => {
  let service: WalletProductsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletProductsService],
    }).compile();

    service = module.get<WalletProductsService>(WalletProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
