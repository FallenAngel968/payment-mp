import { Test, TestingModule } from '@nestjs/testing';
import { WalletProductsController } from './wallet-products.controller';
import { WalletProductsService } from './wallet-products.service';

describe('WalletProductsController', () => {
  let controller: WalletProductsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WalletProductsController],
      providers: [WalletProductsService],
    }).compile();

    controller = module.get<WalletProductsController>(WalletProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
