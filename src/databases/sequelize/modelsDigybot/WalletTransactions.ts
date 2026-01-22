/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  HasOne,
} from 'sequelize-typescript';
import SuscriptionCurrencies from './SuscriptionCurrencies';
import { Organizacion } from './Organizacion';
import { SuscriptionDiscounts } from './SuscriptionDiscounts';
import WalletBalance from './WalletBalance';
import WalletInputTransactionDetails from './WalletInputTransactionDetails';
@Table({ tableName: 'WalletTransactions', timestamps: true })
class WalletTransactions extends Model<WalletTransactions> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Organizacion)
  @Column
  organizationId: number;

  @Column
  coins: number;

  @Column
  isIncomingPay: boolean;

  @Column
  status: string;

  @ForeignKey(() => SuscriptionDiscounts)
  @Column
  discountId: number;

  @ForeignKey(() => WalletBalance)
  @Column
  balanceId: number;

  @Column
  endPaymentDate: Date;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @BelongsTo(() => Organizacion)
  organization: Organizacion;

  @BelongsTo(() => SuscriptionDiscounts)
  discount: SuscriptionDiscounts;

  @BelongsTo(() => WalletBalance)
  balance: WalletBalance;

  @HasOne(() => WalletInputTransactionDetails, { foreignKey: 'transactionId' })
  transactionDetails?: WalletInputTransactionDetails;
}

export default WalletTransactions;
