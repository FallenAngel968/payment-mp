import { Test, TestingModule } from '@nestjs/testing';
import { ConnectPaymentsService } from './connect-payments.service';

describe('ConnectPaymentsService', () => {
  let service: ConnectPaymentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConnectPaymentsService],
    }).compile();

    service = module.get<ConnectPaymentsService>(ConnectPaymentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
