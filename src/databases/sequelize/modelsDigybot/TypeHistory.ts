import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  Default,
  AllowNull,
  HasMany,
  Unique,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';

@Table({ tableName: 'TypeHistory' })
class TypeHistory extends Model<TypeHistory> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idTypeHistory: number;

  @Column
  descripcion: string;
}

export default TypeHistory;
