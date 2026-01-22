import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  ForeignKey,
  BelongsTo,
  BelongsToMany,
  HasMany,
  DataType
} from "sequelize-typescript";
import { Organizacion } from "./Organizacion";
import Module from "./Module";
import User from "./User";
import ListQueue from "./ListQueue";
import Queue from "./Queue";


@Table({ tableName: "List" })
class List extends Model<List> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @AllowNull(false)
  @Column
  isShared: boolean;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Column
  idUserCreated: number;

  @Column(DataType.JSON)
  paramsFilter: any;

  @Column(DataType.JSON)
  fieldIds: any;

  @ForeignKey(() => Module)
  @AllowNull(false)
  @Column
  idModule: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @BelongsTo(() => Module)
  module: Module;

  @BelongsTo(() => User)
  userCreated: User;

  @BelongsToMany(() => Queue, () => ListQueue)
  queues: Queue[];

  // Order by
  @Column
  orderBy: string;

  @Column
  sortOrder: string;
}

export default List;
