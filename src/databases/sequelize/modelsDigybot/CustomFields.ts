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
  BelongsToMany,
} from 'sequelize-typescript';
import Contact from './Contact';
import CustomFieldsData from './CustomFieldsData';
import { Organizacion } from './Organizacion';
import Tags from './Tags';
import User from './User';

@Table
class CustomFields extends Model<CustomFields> {
  [x: string]: any;
  @PrimaryKey
  @AutoIncrement
  @Column
  idCustomField: number;

  @Column
  name: string;

  @Column
  type: string;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;
}

export default CustomFields;
