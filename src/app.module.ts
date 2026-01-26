import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from './databases/sequelize/sequelize.module';
import { StripeAccountsModule } from './stripe_accounts/stripe_accounts.module';
import { ConnectWebhooksModule } from './connect-webhooks/connect-webhooks.module';
import { ConnectPaymentsModule } from './connect-payments/connect-payments.module';
import { WalletProductsModule } from './wallet-products/wallet-products.module';
import { WalletTransactionsModule } from './wallet-transactions/wallet-transactions.module';
import { WalletPaymentsModule } from './wallet-payments/wallet-payments.module';
import { ECommerceController } from './e-commerce/e-commerce.controller';
import { ECommerceModule } from './e-commerce/e-commerce.module';
import { SharedModule } from './shared/shared.module';
import { ShopPreferencesModule } from './shop-preferences/shop-preferences.module';
import { ShoppingPaymentsModule } from './shopping-payments/shopping-payments.module';
import { StripeDigybotModule } from './stripe-digybot/stripe-digybot.module';
import { WebhookDigybotPaymentsModule } from './webhook-digybot-payments/webhook-digybot-payments.module';
import { MercadoPagoDigybotModule } from './mercado-pago-digybot/mercado-pago-digybot.module';
import { MercadoPagoWebhooksModule } from './mercado-pago-webhooks/mercado-pago-webhooks.module';
import { MercadoPagoTestModule } from './mercado-pago-test/mercado-pago-test.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    StripeAccountsModule,
    SequelizeModule,
    ConnectWebhooksModule,
    ConnectPaymentsModule,
    WalletProductsModule,
    WalletTransactionsModule,
    WalletPaymentsModule,
    ECommerceModule,
    SharedModule,
    ShopPreferencesModule,
    ShoppingPaymentsModule,
    StripeDigybotModule,
    WebhookDigybotPaymentsModule,
    MercadoPagoDigybotModule,
    MercadoPagoWebhooksModule,
     MercadoPagoTestModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
