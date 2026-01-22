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
import { SuscriptionDiscounts } from './SuscriptionDiscounts';
import { Organizacion } from './Organizacion';
import { DataTypes } from 'sequelize';
@Table({ tableName: 'WalletBalance', timestamps: true })
class WalletBalance extends Model<WalletBalance> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Organizacion)
  @Column
  organizationId: number;

  @Column
  initialDate: Date;

  @Column
  endDate: Date;

  @Column
  initialBalanceAmount: number;

  @Column
  finalBalanceAmount: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @BelongsTo(() => Organizacion)
  organization: Organizacion;
}

export default WalletBalance;
