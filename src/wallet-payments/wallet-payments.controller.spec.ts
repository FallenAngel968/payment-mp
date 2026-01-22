import { Test, TestingModule } from '@nestjs/testing';
import { WalletPaymentsController } from './wallet-payments.controller';
import { WalletPaymentsService } from './wallet-payments.service';

describe('WalletPaymentsController', () => {
  let controller: WalletPaymentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WalletPaymentsController],
      providers: [WalletPaymentsService],
    }).compile();

    controller = module.get<WalletPaymentsController>(WalletPaymentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
