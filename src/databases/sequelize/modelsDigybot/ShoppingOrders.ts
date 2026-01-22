/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  HasOne,
  HasMany,
  DataType,
} from 'sequelize-typescript';
import ShoppingStatus from './ShoppingStatus';
import Ticket from './Ticket';
import Contact from './Contact';
import ShoppingPayments from './ShoppingPayments';
import ShoppingProducts from './ShoppingProducts';
import ShoppingSuscription from './ShoppingSuscription';
import SuscriptionCurrencies from './SuscriptionCurrencies';
import User from './User';
import Accounts from './Accounts';

@Table({
  tableName: 'ShoppingOrders',
  timestamps: true,
})
class ShoppingOrders extends Model<ShoppingOrders> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => ShoppingStatus)
  @Column
  statusId: number;

  @BelongsTo(() => ShoppingStatus)
  status: ShoppingStatus;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @Column
  total: number;

  @Column
  orgId: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  startDate: Date;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isRecurring: boolean;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  plink: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  stripePaymentLink: string;

  @ForeignKey(() => Accounts)
  @Column
  accountId: number;

  @BelongsTo(() => Accounts)
  account: Accounts;

  @ForeignKey(() => User)
  @Column
  userIdCreated: number;

  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => SuscriptionCurrencies)
  @Column
  currencyId: number;

  @BelongsTo(() => SuscriptionCurrencies)
  currency: SuscriptionCurrencies;

  @HasMany(() => ShoppingPayments, { as: 'payments' }) // Relación con pagos
  payments: ShoppingPayments[];

  @HasMany(() => ShoppingProducts)
  products: ShoppingProducts[];

  @HasMany(() => ShoppingSuscription) // Relación con suscripciones
  subscriptions: ShoppingSuscription[];
}

export default ShoppingOrders;
