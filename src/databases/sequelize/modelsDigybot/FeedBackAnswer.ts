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
  AutoIncrement,
} from 'sequelize-typescript';
import Contact from './Contact';
import FeedBack from './FeedBack';
import FeedBackQuestions from './FeedBackQuestion';
import { Organizacion } from './Organizacion';
import Ticket from './Ticket';
import Whatsapp from './Whatsapp';

@Table
class FeedBackAnswer extends Model<FeedBackAnswer> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idFeedBackAnswer: number;

  @ForeignKey(() => Ticket)
  @Column
  idTicket: number;

  @ForeignKey(() => Contact)
  @Column
  idContact: number;

  @ForeignKey(() => FeedBack)
  @Column
  idFeedBack: number;

  @ForeignKey(() => FeedBackQuestions)
  @Column
  idQuestion: number;

  @Column
  value: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FeedBackAnswer;
