/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  DataType,
} from 'sequelize-typescript';
@Table({
  tableName: 'SuscriptionCurrencies',
  timestamps: true,
  createdAt: false,
  updatedAt: false,
})
class SuscriptionCurrencies extends Model<SuscriptionCurrencies> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  currencyISO: string;

  @Column
  currencySpanishName: string;

  @Column
  currencyEnglishName: string;

  @Column
  countryISO: string;

  @Column({
    field: 'xFlagPosition',
    type: DataType.INTEGER,
  })
  xFlagPosition: number;

  @Column({
    field: 'yFlagPosition',
    type: DataType.INTEGER,
  })
  yFlagPosition: number;

  @Column({
    field: 'dollarExchangeRate',
    type: DataType.INTEGER,
  })
  dollarExchangeRate: number;

  @Column({
    field: 'mexicanPesosExchangeRate',
    type: DataType.INTEGER,
  })
  mexicanPesosExchangeRate: number;
}

export default SuscriptionCurrencies;
