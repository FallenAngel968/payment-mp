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
import FeedBacks from './FeedBack';
import { Organizacion } from './Organizacion';
import Ticket from './Ticket';
import Whatsapp from './Whatsapp';

@Table
class FeedBackQuestions extends Model<FeedBackQuestions> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idQuestion: number;

  @ForeignKey(() => FeedBacks)
  @Column
  idFeedBack: number;

  @Column(DataType.TEXT)
  value: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FeedBackQuestions;
