import { Test, TestingModule } from '@nestjs/testing';
import { ConnectPaymentsController } from './connect-payments.controller';
import { ConnectPaymentsService } from './connect-payments.service';

describe('ConnectPaymentsController', () => {
  let controller: ConnectPaymentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConnectPaymentsController],
      providers: [ConnectPaymentsService],
    }).compile();

    controller = module.get<ConnectPaymentsController>(
      ConnectPaymentsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
