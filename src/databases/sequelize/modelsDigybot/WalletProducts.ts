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
@Table({ tableName: 'WalletProducts', timestamps: true })
class WalletProducts extends Model<WalletProducts> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  description: string;

  @Column
  imageUrl: string;

  @Column
  amount: number;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @Column
  coins: number;

  @Column
  stripeProductId: string;

  @Column
  stripePriceId: string;

  @Column
  active: boolean;

  @ForeignKey(() => SuscriptionDiscounts)
  @Column
  discountId: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;

  @BelongsTo(() => SuscriptionDiscounts)
  discount: SuscriptionDiscounts;
}

export default WalletProducts;
