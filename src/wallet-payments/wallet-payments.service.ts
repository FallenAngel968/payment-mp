import { HttpException, Injectable } from '@nestjs/common';
import WalletBalance from 'src/databases/sequelize/modelsDigybot/WalletBalance';
import WalletTransactions from 'src/databases/sequelize/modelsDigybot/WalletTransactions';

@Injectable()
export class WalletPaymentsService {
  async paymentSuccess(id: number) {
    const transaction = await WalletTransactions.findByPk(id);
    if (!transaction) {
      throw new HttpException('Transaction_not_found', 400);
    }

    transaction.update({
      status: 'paid',
      endPaymentDate: new Date(),
    });

    const balance = await WalletBalance.findOne({
      where: { id: transaction.balanceId },
    });

    balance.update({
      finalBalanceAmount: balance.finalBalanceAmount + transaction.coins,
    });
  }
}
