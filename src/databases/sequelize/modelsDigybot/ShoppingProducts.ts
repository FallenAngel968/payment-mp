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
import ShoppingOrders from './ShoppingOrders';
import Product from './Product';
import ShoppingSuscription from './ShoppingSuscription';
import ShoppingPayments from './ShoppingPayments';
@Table({
  tableName: 'ShoppingProducts',
  timestamps: true,
})
class ShoppingProducts extends Model<ShoppingProducts> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => ShoppingOrders)
  @Column
  orderId: number;

  @BelongsTo(() => ShoppingOrders)
  order: ShoppingOrders;

  @ForeignKey(() => Product)
  @Column
  productId: number;

  @BelongsTo(() => Product)
  product: Product;

  @Column
  quantity: number;

  @Column
  price: number;

  @Column
  discount: number;

  @ForeignKey(() => ShoppingPayments)
  @Column
  paymentId: string;

  @BelongsTo(() => ShoppingPayments)
  payment: ShoppingPayments;
  
  @ForeignKey(() => ShoppingSuscription)
  @Column
  subscriptionId: string;
  
  @BelongsTo(() => ShoppingSuscription, {
    foreignKey: 'subscriptionId',
    targetKey: 'stripeIdSuscription',
  })
  suscription: ShoppingSuscription;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;

  @Column
  variantGroupId: string;

  @Column
  variantValue: string;
}

export default ShoppingProducts;
