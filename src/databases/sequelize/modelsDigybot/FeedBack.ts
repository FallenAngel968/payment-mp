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
  HasMany,
  AllowNull,
} from 'sequelize-typescript';
import Contact from './Contact';
import FeedBackQuestions from './FeedBackQuestion';
import { Organizacion } from './Organizacion';
import Ticket from './Ticket';
import Whatsapp from './Whatsapp';

@Table
class FeedBack extends Model<FeedBack> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idFeedBack: number;

  @Column(DataType.TEXT)
  nameFeedBack: string;

  @Column
  farewellMessage: string;

  @Column
  language: string;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @Column
  active: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => FeedBackQuestions, {
    foreignKey: 'idFeedBack',
  })
  questions: FeedBackQuestions[];
}

export default FeedBack;
