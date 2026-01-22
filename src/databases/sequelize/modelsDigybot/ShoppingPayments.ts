import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  DataType,
} from 'sequelize-typescript';
import ShoppingOrders from './ShoppingOrders';
import ShoppingSuscription from './ShoppingSuscription';
import User from './User';

@Table({
  tableName: 'ShoppingPayments',
  timestamps: true,
})
class ShoppingPayments extends Model<ShoppingPayments> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => ShoppingOrders)
  @Column({
    type: DataType.INTEGER,
  })
  orderId: number;

  @BelongsTo(() => ShoppingOrders)
  order: ShoppingOrders;



   @ForeignKey(() => User) 
  @Column({
    type: DataType.INTEGER,
  })
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount: number;

  @Column({
    type: DataType.ENUM(
      'pending',
      'to_review',
      'completed',
      'failed',
      'cancelled',
      'refunded',
    ),
    allowNull: false,
    defaultValue: 'pending',
  })
  status: string;

  @Column({
    type: DataType.ENUM(
      'credit_card',
      'debit_card',
      'paypal',
      'stripe',
      'cash',
      'transfer',
      'other',
    ),
    allowNull: true,
  })
  paymentMethod: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  transactionId: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  paymentDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  paymentExpirationDate: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  notes: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  metadata: object;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @Column
  deletedAt: Date;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  stripeIdPayment: string;

  @ForeignKey(() => ShoppingSuscription)
  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  stripeIdSuscription: string;

  @BelongsTo(() => ShoppingSuscription, { 
    foreignKey: 'stripeIdSuscription',
    targetKey: 'stripeIdSuscription' 
  })
  suscription: ShoppingSuscription;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  stripeIdInvoice: string;

}

export default ShoppingPayments;
