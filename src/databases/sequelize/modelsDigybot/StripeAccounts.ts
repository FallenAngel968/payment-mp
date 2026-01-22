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
import User from './User';
import SuscriptionCurrencies from './SuscriptionCurrencies';
@Table({ tableName: 'StripeAccounts', timestamps: true })
class StripeAccounts extends Model<StripeAccounts> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @Column
  accountId: string;

  @Column
  type: string;

  @Column
  accountName: string;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @Column
  organizationId: number;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;

  @Column
  active: boolean;

  @Column
  comissionRate: number;
}

export default StripeAccounts;
