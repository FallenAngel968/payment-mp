import { Test, TestingModule } from '@nestjs/testing';
import { ConnectWebhooksController } from './connect-webhooks.controller';
import { ConnectWebhooksService } from './connect-webhooks.service';

describe('ConnectWebhooksController', () => {
  let controller: ConnectWebhooksController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConnectWebhooksController],
      providers: [ConnectWebhooksService],
    }).compile();

    controller = module.get<ConnectWebhooksController>(
      ConnectWebhooksController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
