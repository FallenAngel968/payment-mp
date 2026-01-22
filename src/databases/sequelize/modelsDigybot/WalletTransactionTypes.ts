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
@Table({ tableName: 'WalletTransactionTypes', timestamps: true })
class WalletTransactionTypes extends Model<WalletTransactionTypes> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  typeEs: string;

  @Column
  typeEn: string;

  @Column
  cost: number;

  @Column
  active: boolean;
}

export default WalletTransactionTypes;
