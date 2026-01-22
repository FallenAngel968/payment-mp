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
import TypeHistory from './TypeHistory';
import User from './User';

@Table({ tableName: 'UsersHistory' })
class UsersHistory extends Model<UsersHistory> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idUserHistory: number;

  // Relacion con usuarios
  @ForeignKey(() => User)
  @Column
  idUser: number;

  // Relacion con TypeHistory
  @ForeignKey(() => TypeHistory)
  @Column
  idTypeHistory: number;

  @BelongsTo(() => TypeHistory, {
    foreignKey: 'idTypeHistory',
  })
  typeHistory: TypeHistory;

  // Relacion con usuarios
  @ForeignKey(() => User)
  @Column
  updateUser: number;

  @BelongsTo(() => User, {
    foreignKey: 'updateUser',
  })
  userUpdate: User;

  @Column
  nota: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default UsersHistory;
