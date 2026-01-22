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
import User from './User';

@Table
class ContactsTags extends Model<ContactsTags> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idContactTag: number;

  // Relacion con contacto
  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  // Relacion con Tag
  @ForeignKey(() => Tags)
  @Column
  idTag: number;

  @BelongsTo(() => Tags)
  tag: Tags;
}

export default ContactsTags;
