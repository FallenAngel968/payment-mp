/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import SuscriptionCurrencies from './SuscriptionCurrencies';
import { Organizacion } from './Organizacion';
import { PaymentMethods } from './PaymentMethods';
import User from './User';
import WalletTransactions from './WalletTransactions';
import WalletTransactionTypes from './WalletTransactionTypes';
import PreloadedFile from './PreloadedFile';
@Table({ tableName: 'WalletInputTransactionDetails', timestamps: true })
class WalletInputTransactionDetails extends Model<WalletInputTransactionDetails> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => WalletTransactions)
  @Column
  transactionId: number;

  @Column
  amount: number;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @ForeignKey(() => PaymentMethods)
  @Column
  paymentMethodId: number;

  @ForeignKey(() => Organizacion)
  @Column
  organizationId: number;

  @Column
  description: string;

  @ForeignKey(() => WalletTransactionTypes)
  @Column
  transactionTypeId: number;

  @ForeignKey(() => User)
  @Column
  paymentUserId: number;

  @ForeignKey(() => PreloadedFile)
  @Column
  voucherFileId: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;

  @BelongsTo(() => PaymentMethods)
  paymentMethod: PaymentMethods;

  @BelongsTo(() => Organizacion)
  organization: Organizacion;

  @BelongsTo(() => WalletTransactionTypes)
  transactionType: WalletTransactionTypes;

  @BelongsTo(() => User)
  paymentUser: User;

  @BelongsTo(() => PreloadedFile)
  voucherFile: PreloadedFile;
}

export default WalletInputTransactionDetails;
