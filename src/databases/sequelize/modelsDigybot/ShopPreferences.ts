import {
  Model,
  Column,
  Table,
  DataType,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  AutoIncrement,
  Unique,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';
import SuscriptionCurrencies from './SuscriptionCurrencies';
import PreloadedFile from './PreloadedFile';

@Table({
  tableName: 'ShopPreferences',
  timestamps: true,
})
export class ShopPreferences extends Model<ShopPreferences> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id: number;

  @Unique
  @ForeignKey(() => Organizacion)
  @Column(DataType.INTEGER)
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @Column(DataType.STRING(20))
  primaryColor: string;

  @Column(DataType.STRING(20))
  secondaryColor: string;

  @Column(DataType.STRING(50))
  name: string;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column(DataType.INTEGER)
  currencyId: number;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;

  @ForeignKey(() => PreloadedFile)
  @Column(DataType.INTEGER)
  shopLogoId: number;

  @BelongsTo(() => PreloadedFile, { as: 'shopLogo' })
  shopLogo: PreloadedFile;

  @Column(DataType.STRING(2))
  lang: string;

  @ForeignKey(() => PreloadedFile)
  @Column(DataType.INTEGER)
  backgroundImageId: number;

  @BelongsTo(() => PreloadedFile, { as: 'backgroundImage' })
  backgroundImage: PreloadedFile;

  @Column(DataType.TEXT)
  privacyPolicy: string;

  @Column(DataType.TEXT)
  termsConditions: string;

  @CreatedAt
  @Column(DataType.DATE)
  createdAt: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updatedAt: Date;

  @DeletedAt
  @Column(DataType.DATE)
  deletedAt: Date;
}
