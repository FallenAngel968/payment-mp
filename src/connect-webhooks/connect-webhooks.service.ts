import { HttpException, Injectable, Logger } from '@nestjs/common';
import { WebhoookBody } from './dto/connect-webhooks.dto';
import StripeAccounts from 'src/databases/sequelize/modelsDigybot/StripeAccounts';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
const Stripe = require('stripe');

@Injectable()
export class ConnectWebhooksService {
  private readonly logger = new Logger(ConnectWebhooksService.name);

  async connectWebhooks() {
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const webhook = await stripe.webhookEndpoints.create({
      enabled_events: [
        'account.application.deauthorized',
        'account.external_account.updated',
        'account.updated',
        'payment_intent.succeeded',
        'payout.failed',
      ],
      url: `${process.env.BACKEND_DNS}connect-webhooks/webhook-received`,
      connect: true,
    });
    console.log('webhoooks', webhook);
  }

  async webhooks(rawBody: any, body: any, signature: any) {
    console.log('body', body);
    console.log('signature', signature);

    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    // Only verify the event if you have an endpoint secret defined.
    // Otherwise use the basic event deserialized with JSON.parse
    // Get the signature sent by Stripe
    try {
      stripe.webhooks.constructEvent(
        rawBody,
        signature,
        process.env.ENDPOINT_SECRET,
      );
    } catch (err) {
      console.log(`⚠️  Webhook signature verification failed.`, err.message);
      throw new HttpException(
        '⚠️  Webhook signature verification failed.',
        400,
      );
    }
    switch (body.type) {
      case 'account.updated':
        const account = await StripeAccounts.findOne({
          where: { accountId: body.account },
        });
        if (!account) {
          return true;
        }
        const currency = await SuscriptionCurrencies.findOne({
          where: { currencyISO: body.data.object.default_currency },
        });
        account.update({
          active:
            body.data.object.charges_enabled &&
            body.data.object.details_submitted,
          currencyId: currency.id,
        });
        break;
      case 'payment.created':
        break;
      default:
        break;
    }
  }
}
