/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  Default,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
  HasMany,
  HasOne,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';
import SuscriptionCurrencies from './SuscriptionCurrencies';
import Product from './Product';
import StripeAccounts from './StripeAccounts';
import Contact from './Contact';
@Table({
  tableName: 'ProductPayments',
  timestamps: true,
  createdAt: true,
  updatedAt: true,
})
class ProductPayments extends Model<ProductPayments> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @ForeignKey(() => StripeAccounts)
  @Column
  accountId: number;

  @ForeignKey(() => Product)
  @Column
  productId: number;

  @Column
  price: number;

  @Column
  comission: number;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @Column
  status: string;

  // Agregar relacion con organizacion
  @ForeignKey(() => Organizacion)
  @Column
  organizationId: number;

  @CreatedAt
  createdAt: Date;

  @CreatedAt
  updatedAt: Date;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;
}

export default ProductPayments;
