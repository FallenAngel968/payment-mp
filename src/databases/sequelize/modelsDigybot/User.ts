import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  BeforeCreate,
  BeforeUpdate,
  PrimaryKey,
  AutoIncrement,
  Default,
  HasMany,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import Ticket from './Ticket';
import Queue from './Queue';
import UserQueue from './UserQueue';
import Whatsapp from './Whatsapp';
import { Organizacion } from './Organizacion';
import UsersHistory from './UsersHistory';

@Table
class User extends Model<User> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  email: string;

  @Column(DataType.VIRTUAL)
  password: string;

  @Column
  passwordHash: string;

  @Default(0)
  @Column
  tokenVersion: number;

  @Default('admin')
  @Column
  profile: string;

  @Default(true)
  @Column
  forcePass: boolean;

  @Default(false)
  @Column
  online: boolean;

  @Default(true)
  @Column
  active: boolean;

  // Eliminar referencia y campo de whatsapp ID
  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @HasMany(() => UsersHistory, {
    foreignKey: 'idUser',
  })
  userLogs: UsersHistory[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  // Agregar relacion con organizacion
  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @BelongsToMany(() => Queue, () => UserQueue)
  queues: Queue[];
}

export default User;
