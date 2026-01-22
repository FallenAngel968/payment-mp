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
import { Organizacion } from './Organizacion';
import { PaymentMethods } from './PaymentMethods';
import User from './User';
import WalletTransactions from './WalletTransactions';
import WalletTransactionTypes from './WalletTransactionTypes';
@Table({ tableName: 'WalletOutboundTransactionDetails', timestamps: true })
class WalletOutboundTransactionDetails extends Model<WalletOutboundTransactionDetails> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => WalletTransactions)
  @Column
  transactionId: number;

  @ForeignKey(() => Organizacion)
  @Column
  organizationId: number;

  @Column
  description: string;

  @ForeignKey(() => WalletTransactionTypes)
  @Column
  transactionTypeId: number;

  @Column
  amount: number;

  @Column
  quantity: number;

  @Column
  totalAmount: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @BelongsTo(() => Organizacion)
  organization: Organizacion;

  @BelongsTo(() => WalletTransactionTypes)
  transactionType: WalletTransactionTypes;
}

export default WalletOutboundTransactionDetails;
