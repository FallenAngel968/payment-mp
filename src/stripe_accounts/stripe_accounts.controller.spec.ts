import { Test, TestingModule } from '@nestjs/testing';
import { StripeAccountsController } from './stripe_accounts.controller';
import { StripeAccountsService } from './stripe_accounts.service';

describe('StandarAccountsController', () => {
  let controller: StripeAccountsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StripeAccountsController],
      providers: [StripeAccountsService],
    }).compile();

    controller = module.get<StripeAccountsController>(StripeAccountsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
