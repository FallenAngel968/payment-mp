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
@Table({ tableName: 'CoinsWalletEquivalences', timestamps: true })
class CoinsWalletEquivalences extends Model<CoinsWalletEquivalences> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @Column
  price: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;
}

export default CoinsWalletEquivalences;
