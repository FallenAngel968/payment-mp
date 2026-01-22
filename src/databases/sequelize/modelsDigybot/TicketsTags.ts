import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  Unique,
  Default,
  HasMany,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import Contact from './Contact';
import Tags from './Tags';
import Ticket from './Ticket';
import User from './User';

@Table
class TicketsTags extends Model<TicketsTags> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idTicketTag: number;

  // Relacion con ticket
  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  // Relacion con Tag
  @ForeignKey(() => Tags)
  @Column
  idTag: number;

  @BelongsTo(() => Tags)
  tag: Tags;
}

export default TicketsTags;
