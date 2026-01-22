import { Test, TestingModule } from '@nestjs/testing';
import { StripeAccountsService } from './stripe_accounts.service';

describe('StripeAccountsService', () => {
  let service: StripeAccountsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StripeAccountsService],
    }).compile();

    service = module.get<StripeAccountsService>(StripeAccountsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
