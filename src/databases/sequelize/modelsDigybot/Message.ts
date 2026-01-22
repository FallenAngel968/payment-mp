import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  PrimaryKey,
  Default,
  BelongsTo,
  ForeignKey,
  Index,
} from 'sequelize-typescript';
import Contact from './Contact';
import SourceInformation from './SourceInformation';
import Ticket from './Ticket';
import User from './User';
import { Stories } from './Stories';

@Table
class Message extends Model<Message> {
  @PrimaryKey
  @Column
  id: string;

  @Default(0)
  @Column
  ack: number;

  @Default(false)
  @Column
  read: boolean;

  @Default(false)
  @Column
  fromMe: boolean;

  @Column(DataType.TEXT)
  body: string;

  @Column
  mediaUrl: string;

  @Column
  mediaType: string;

  @Default(false)
  @Column
  isDeleted: boolean;

  @CreatedAt
  @Column(DataType.DATE(6))
  createdAt: Date;

  @UpdatedAt
  @Column(DataType.DATE(6))
  updatedAt: Date;

  @ForeignKey(() => Message)
  @Column
  quotedMsgId: string;

  @BelongsTo(() => Message, 'quotedMsgId')
  quotedMsg: Message;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @ForeignKey(() => SourceInformation)
  @Default(1)
  @Column
  idSourceInformation: number;

  @BelongsTo(() => User, 'userId')
  user: User;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact, 'contactId')
  contact: Contact;

  @Default(false)
  @Column
  msgApi: boolean;

  @Column({ allowNull: true, type: DataType.STRING(255) })
  @Index({ name: 'storyId', using: 'BTREE', order: 'ASC', unique: false })
  storyId?: string;

  @BelongsTo(() => Stories, { foreignKey: 'storyId' })
  story?: Stories;
}

export default Message;
