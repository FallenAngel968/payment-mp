import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  ForeignKey,
  BelongsTo,
  HasMany,
  AutoIncrement,
  Default,
} from 'sequelize-typescript';

import Contact from './Contact';
import Message from './Message';
import Queue from './Queue';
import SourceInformation from './SourceInformation';
import TicketsTags from './TicketsTags';
import User from './User';
import Whatsapp from './Whatsapp';

@Table
class Ticket extends Model<Ticket> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column({ defaultValue: 'pending' })
  status: string;

  @Column
  unreadMessages: number;

  @Column
  botActive: number;

  @Column
  botValue: number;

  @Column
  botFinish: number;

  @Column
  control: string;

  @Column
  lastMessage: string;

  @Default(false)
  @Column
  isGroup: boolean;

  @Column
  expirationChat: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @ForeignKey(() => User)
  @Column
  lastUserId: number;

  @Column
  messageAgent: string;

  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @ForeignKey(() => SourceInformation)
  @Column
  idSourceInformation: number;

  @BelongsTo(() => Queue)
  queue: Queue;

  @HasMany(() => Message)
  messages: Message[];

  @HasMany(() => TicketsTags)
  tagsTicket: TicketsTags[];
}

export default Ticket;
