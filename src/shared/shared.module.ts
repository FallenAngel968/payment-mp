import { Module } from '@nestjs/common';
import { MessagesDigybotApiService } from './digybot/messages-digybot-api.service';

@Module({
  providers: [MessagesDigybotApiService],
  exports: [MessagesDigybotApiService],
})
export class SharedModule {}
