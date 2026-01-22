import { HttpException, Injectable, Logger } from '@nestjs/common';
import {
  CreateSPEIPurchaseDto,
  CreateWalletTransactionDto,
} from './dto/create-wallet-transaction.dto';
import { UpdateWalletTransactionDto } from './dto/update-wallet-transaction.dto';
import WalletTransactions from 'src/databases/sequelize/modelsDigybot/WalletTransactions';
import WalletProducts from 'src/databases/sequelize/modelsDigybot/WalletProducts';
import { PaymentMethods } from 'src/databases/sequelize/modelsDigybot/PaymentMethods';
import WalletInputTransactionDetails from 'src/databases/sequelize/modelsDigybot/WalletInputTransactionDetails';
import WalletTransactionTypes from 'src/databases/sequelize/modelsDigybot/WalletTransactionTypes';
import WalletBalance from 'src/databases/sequelize/modelsDigybot/WalletBalance';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
import CoinsWalletEquivalences from 'src/databases/sequelize/modelsDigybot/CoinsWalletEquivalences';
import { Op } from 'sequelize';

const Stripe = require('stripe');

@Injectable()
export class WalletTransactionsService {
  private readonly logger = new Logger(WalletTransactionsService.name);

  constructor() {}

  async coinPurchaseByStripe(
    createWalletTransactionDto: CreateWalletTransactionDto,
    organizationId: number,
    paymentUserId: number,
  ) {
    const walletProduct = await WalletProducts.findOne({
      where: {
        id: createWalletTransactionDto.walletProductId,
        active: true,
      },
    });

    if (!walletProduct) {
      throw new HttpException('Product_not_found', 400);
    }

    const paymentMethod = await PaymentMethods.findOne({
      where: { tipo: 'Stripe' },
    });

    const currentBalance = await this.findOrCreateBalance(
      new Date(),
      organizationId,
    );

    const walletTransaction = await WalletTransactions.create({
      organizationId,
      coins: walletProduct.coins,
      isIncomingPay: true,
      status: 'created',
      discountId: walletProduct.discountId,
      balanceId: currentBalance.id,
    });

    const transactionType = await WalletTransactionTypes.findOne({
      where: { typeEn: 'Stripe Coins' },
    });

    const walletTransactionDetail = await WalletInputTransactionDetails.create({
      transactionId: walletTransaction.id,
      amount: walletProduct.amount,
      currencyId: walletProduct.currencyId,
      paymentMethodId: paymentMethod.id,
      organizationId,
      description: createWalletTransactionDto.description,
      transactionTypeId: transactionType.id,
      paymentUserId,
    });

    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price: walletProduct.stripePriceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.BACKEND_DNS}wallet-payments/${walletTransaction.id}`,
      cancel_url: `${process.env.FRONTEND_DNS}wallet`,
    });

    return { url: session.url };
  }

  async coinPurchaseBySPEI(
    createWalletTransactionDto: CreateSPEIPurchaseDto,
    organizationId: number,
    paymentUserId: number,
  ) {
    const paymentMethod = await PaymentMethods.findOne({
      where: { tipo: 'SPEI' },
    });

    const currentBalance = await this.findOrCreateBalance(
      new Date(),
      organizationId,
    );

    const currencyEquivalence = await CoinsWalletEquivalences.findOne({
      include: [
        {
          model: SuscriptionCurrencies,
          as: 'currency',
          where: { currencyISO: 'MXN' },
        },
      ],
    });

    const coins = createWalletTransactionDto.amount * currencyEquivalence.price;

    const walletTransaction = await WalletTransactions.create({
      organizationId,
      coins: coins,
      isIncomingPay: true,
      status: 'pending',
      balanceId: currentBalance.id,
    });

    const transactionType = await WalletTransactionTypes.findOne({
      where: { typeEn: 'SPEI Coins' },
    });

    const walletTransactionDetail = await WalletInputTransactionDetails.create({
      transactionId: walletTransaction.id,
      amount: createWalletTransactionDto.amount,
      currencyId: currencyEquivalence.currencyId,
      paymentMethodId: paymentMethod.id,
      organizationId,
      description: createWalletTransactionDto.description,
      transactionTypeId: transactionType.id,
      paymentUserId,
      voucherFileId: createWalletTransactionDto.voucherFileId,
    });

    return walletTransaction;
  }

  async findAll(organizationId) {
    return await WalletTransactions.findAll({
      where: { organizationId },
    });
  }

  async findOne(id: number, organizationId: number) {
    return await WalletTransactions.findByPk(id, {
      include: [
        {
          model: WalletInputTransactionDetails,
          as: 'transactionDetails',
        },
      ],
    });
  }

  async findByPeriod(month: number, year: number, organizationId: number) {
    const date = new Date(`${year}-${month}`);
    console.log('date--->', date);
    const transactions = await WalletTransactions.findAll({
      where: { organizationId },
      include: [
        {
          model: WalletBalance,
          as: 'balance',
          where: {
            initialDate: { [Op.lte]: date },
            endDate: { [Op.gte]: date },
          },
        },
      ],
    });

    const monthBalance = await this.findOrCreateBalance(date, organizationId);
    const currentBalance = await this.findOrCreateBalance(
      new Date(),
      organizationId,
    );

    return { transactions, monthBalance, currentBalance };
  }

  async updateSPEIPayment(
    id: number,
    updateWalletTransactionDto: UpdateWalletTransactionDto,
  ) {
    const transaction = await WalletTransactions.findByPk(id);
    if (!transaction) {
      throw new HttpException('Transaction not found', 404);
    }

    if (transaction.status != 'pending') {
      throw new HttpException('Transaction is not pending', 404);
    }

    const transactionDetails = await WalletInputTransactionDetails.findOne({
      where: { transactionId: id },
      include: [
        {
          model: WalletTransactionTypes,
          as: 'transactionType',
          where: { typeEn: 'SPEI Coins' },
        },
      ],
    });

    if (!transactionDetails) {
      throw new HttpException('Transaction details not found', 404);
    }

    const status = updateWalletTransactionDto.status ? 'paid' : 'rejected';
    await transaction.update({
      status,
      endPaymentDate: new Date(),
    });

    await transactionDetails.update({
      description: updateWalletTransactionDto.description,
    });

    const balance = await WalletBalance.findOne({
      where: { id: transaction.balanceId },
    });

    balance.update({
      finalBalanceAmount: balance.finalBalanceAmount + transaction.coins,
    });

    return true;
  }

  async remove(id: number) {
    return `This action removes a #${id} walletTransaction`;
  }

  async paymentSuccess(id: number) {
    const transaction = await WalletTransactions.findByPk(id);
    if (!transaction) {
      throw new HttpException('Transaction_not_found', 400);
    }

    transaction.update({
      status: 'paid',
    });

    const balance = await WalletBalance.findOne({
      where: { id: transaction.balanceId },
    });

    balance.update({
      finalBalanceAmount: balance.finalBalanceAmount + transaction.coins,
    });
  }

  async findOrCreateBalance(date: Date, organizationId: number) {
    let currentBalance = await WalletBalance.findOne({
      where: {
        initialDate: { [Op.lte]: date },
        endDate: { [Op.gte]: date },
        organizationId,
      },
    });
    if (!currentBalance) {
      const lastBalance = await WalletBalance.findOne({
        where: {
          organizationId,
        },
        order: [['createdAt', 'DESC']],
      });
      const initialDate = new Date(
        `${date.getFullYear()}-${date.getMonth() + 1}`,
      );
      const endDate = new Date(`${date.getFullYear()}-${date.getMonth() + 2}`);
      currentBalance = await WalletBalance.create({
        organizationId,
        initialDate,
        endDate,
        initialBalanceAmount: lastBalance?.finalBalanceAmount || 0,
        finalBalanceAmount: lastBalance?.finalBalanceAmount || 0,
      });
    }
    return currentBalance;
  }
}
