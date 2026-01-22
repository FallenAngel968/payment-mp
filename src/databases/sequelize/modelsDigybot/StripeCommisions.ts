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
@Table({ tableName: 'StripeCommissions', timestamps: true })
class StripeCommissions extends Model<StripeCommissions> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @Column
  percentCommission: number;

  @Column
  fixedCommission: number;

  @Column
  aditionalCurrencyCommission: number;

  @Column
  taxCommission: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @Column
  active: boolean;
}

export default StripeCommissions;
