import {
  Table,
  Column,
  CreatedAt,
  Model,
  ForeignKey,
  PrimaryKey,
  AutoIncrement,
  BelongsTo,
  UpdatedAt,
} from 'sequelize-typescript';
import User from './User';
import Ticket from './Ticket';
import Contact from './Contact';

@Table({ tableName: 'TransferHistory' })
class TransferHistory extends Model<TransferHistory> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id_th: number;

  @Column
  messageAgent: string;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => User)
  @Column
  userId_toward: number;

  @BelongsTo(() => User, 'userId_toward')
  userTo: User;

  @ForeignKey(() => User)
  @Column
  userId_from: number;

  @BelongsTo(() => User, 'userId_from')
  userFrom: User;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
export default TransferHistory;
