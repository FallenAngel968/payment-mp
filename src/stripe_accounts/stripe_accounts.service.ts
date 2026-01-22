import { HttpException, Injectable, Logger } from '@nestjs/common';
import { Organizacion } from 'src/databases/sequelize/modelsDigybot/Organizacion';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductPrice from 'src/databases/sequelize/modelsDigybot/ProductPrices';
import StripeAccounts from 'src/databases/sequelize/modelsDigybot/StripeAccounts';
const Stripe = require('stripe');

// const { BACKEND_DNS, FRONTEND_URL, STRIPE_SECRET_KEY } = process.env;

@Injectable()
export class StripeAccountsService {
  private readonly logger = new Logger(StripeAccountsService.name);

  async getAccounts(organizationId: number) {
    return await StripeAccounts.findAll({
      where: { organizationId },
    });
  }

  async createAccount(
    type: string,
    country: string,
    email: string,
    userId: number,
    organizationId: number,
  ) {
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

    const accountExists = await StripeAccounts.findOne({
      where: {
        organizationId,
      },
    });

    if (accountExists) {
      throw new HttpException('Account_exists', 400);
    }

    let capabilities = {};
    if (type == 'express') {
      capabilities = {
        card_payments: { requested: true },
        transfers: { requested: true },
      };
    }

    const account = await stripe.accounts.create({
      type: type,
      country: country,
      email: email,
      capabilities,
    });

    const org = await Organizacion.findByPk(organizationId);

    await StripeAccounts.create({
      userId,
      type,
      accountId: account.id,
      accountName: `${org.nombre} ${type}`,
      organizationId,
      comissionRate: parseFloat(process.env.DIGYTO_COMMISSION),
    });

    return await stripe.accountLinks.create({
      account: account.id,
      // refresh_url: `${process.env.BACKEND_DNS}stripe-accounts/refresh-url`,
      refresh_url: `${process.env.FRONTEND_DNS}admin/payment-integration`,
      return_url: `${process.env.FRONTEND_DNS}admin/payment-integration`,
      type: 'account_onboarding',
    });
  }

  // async createAccountLink(
  //     accountId: string
  // ) {
  //     const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

  //     return await stripe.accountLinks.create({
  //         account: accountId,
  //         refresh_url: `${process.env.BACKEND_DNS}standar-accounts/account-link-success`,
  //         return_url: `${process.env.BACKEND_DNS}standar-accounts/account-link-failed`,
  //         type: 'account_onboarding'
  //     });
  // }

  async accountInfo(id: number, organizationId: number) {
    if (isNaN(id)) {
      throw new HttpException('AccountId must be a number', 400);
    }
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const stripeAccount = await StripeAccounts.findOne({
      where: { id, organizationId },
    });
    if (!stripeAccount) {
      throw new HttpException('Account not found', 404);
    }

    return await stripe.accounts.retrieve(stripeAccount.accountId);
  }

  async accountLink(id: number, organizationId: number) {
    if (isNaN(id)) {
      throw new HttpException('AccountId must be a number', 400);
    }
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const stripeAccount = await StripeAccounts.findOne({
      where: { id, organizationId },
    });
    if (!stripeAccount) {
      throw new HttpException('Account not found', 404);
    }

    return await stripe.accountLinks.create({
      account: stripeAccount.accountId,
      refresh_url: `${process.env.FRONTEND_DNS}admin/payment-integration`,
      return_url: `${process.env.FRONTEND_DNS}admin/payment-integration`,
      type: 'account_onboarding',
    });
  }

  async updateAccount(
    id: number,
    organizationId: number,
    email: string,
    default_currency: string,
  ) {
    if (isNaN(id)) {
      throw new HttpException('AccountId must be a number', 400);
    }
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const stripeAccount = await StripeAccounts.findOne({
      where: { id, organizationId },
    });

    if (!stripeAccount) {
      throw new HttpException('Account not found', 404);
    }

    return await stripe.accounts.update(stripeAccount.accountId, {
      email,
      default_currency,
    });
  }

  async deleteAccount(id: number, organizationId: number) {
    if (isNaN(id)) {
      throw new HttpException('AccountId must be a number', 400);
    }
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

    const stripeAccount = await StripeAccounts.findOne({
      where: { id, organizationId },
    });

    if (!stripeAccount) {
      throw new HttpException('Account not found', 404);
    }

    const deletedAccount = await stripe.accounts.del(stripeAccount.accountId);
    if (deletedAccount?.deleted == true) {
      stripeAccount.destroy();
      return true;
    } else {
      throw new HttpException('Error deleting account in Stripe', 404);
    }
  }

  async getDashboardLink(id: number, organizationId: number) {
    if (isNaN(id)) {
      throw new HttpException('AccountId must be a number', 400);
    }
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

    const stripeAccount = await StripeAccounts.findOne({
      where: { id, organizationId },
    });

    if (!stripeAccount) {
      throw new HttpException('Account not found', 404);
    }
    if (stripeAccount.type == 'standard') {
      return { url: 'https://dashboard.stripe.com/dashboard' };
    }

    return await stripe.accounts.createLoginLink(stripeAccount.accountId);
  }
}
