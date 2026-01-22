import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  DataType,
  BelongsTo,
} from 'sequelize-typescript';
import ShoppingOrders from './ShoppingOrders';
import ShoppingProducts from './ShoppingProducts';
import Contact from './Contact';
import User from './User';
import Accounts from './Accounts';

@Table({
  tableName: 'ShoppingSuscriptions',
  timestamps: true, // Maneja automáticamente createdAt y updatedAt
})
class ShoppingSuscription extends Model<ShoppingSuscription> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

   @Column({
     type: DataType.STRING,
     allowNull: false,
     unique: true,
   })
  stripeIdSuscription: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  organizationId: number;

  @ForeignKey(() => Contact)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  contactId: number;

  @ForeignKey(() => Accounts)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  accountId: number;

 @BelongsTo(() => Accounts)
  account: Accounts;

   @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  userId: number;

   @ForeignKey(() => ShoppingOrders)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  orderId: number;

  @BelongsTo(() => ShoppingOrders)
  order: ShoppingOrders;

  @BelongsTo(() => User)
  user: User;

  @BelongsTo(() => Contact)
  contact: Contact;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  subscriptionStart: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  subscriptionEnd: Date;

  @Column({
    type: DataType.ENUM(
      'incomplete',
      'incomplete_expired',
      'trialing',
      'active',
      'past_due',
      'canceled',
      'unpaid',
    ),
    allowNull: false,
    defaultValue: 'incomplete',
  })
  status: 'incomplete' | 'incomplete_expired' | 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid';

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  total: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  interval: 'weekly' | 'monthly' | 'quarterly' | 'semiannual' | 'annual';


  @Column({
    type: DataType.DATE,
    field: 'createdAt',
  })
  createdAt: Date;

  @Column({
    type: DataType.DATE,
    field: 'updatedAt',
  })
  updatedAt: Date;

  @Column({
    type: DataType.DATE,
    field: 'deletedAt',
  })
  deletedAt: Date;

  // Relación inversa opcional: suscripción -> productos (vía stripeIdSuscription)
  // Útil si en algún punto quieres incluir productos partiendo de ShoppingSuscription
  // @HasMany(() => ShoppingProducts, { foreignKey: 'subscriptionId', sourceKey: 'stripeIdSuscription' })
  // products: ShoppingProducts[];
}

export default ShoppingSuscription;
