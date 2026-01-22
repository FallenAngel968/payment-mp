import { Test, TestingModule } from '@nestjs/testing';
import { ConnectWebhooksService } from './connect-webhooks.service';

describe('ConnectWebhooksService', () => {
  let service: ConnectWebhooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConnectWebhooksService],
    }).compile();

    service = module.get<ConnectWebhooksService>(ConnectWebhooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
