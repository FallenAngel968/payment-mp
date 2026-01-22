import { Module } from '@nestjs/common';
import { StripeAccountsService } from './stripe_accounts.service';
import { StripeAccountsController } from './stripe_accounts.controller';

@Module({
  controllers: [StripeAccountsController],
  providers: [StripeAccountsService],
})
export class StripeAccountsModule {}
