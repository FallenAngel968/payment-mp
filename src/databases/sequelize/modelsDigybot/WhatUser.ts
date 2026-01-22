import {
  Model,
  Table,
  Column,
  AllowNull,
  AutoIncrement,
  Unique,
  Default,
  PrimaryKey,
  Comment,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import User from './User';
import Whatsapp from './Whatsapp';

@Table({ tableName: 'what_user' })
export class WhatUser extends Model<WhatUser> {
  @Comment('')
  @AllowNull(false)
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  /*   @ForeignKey(() => Whatsapp)
  @Comment("")
  @AllowNull(false)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @ForeignKey(() => User)
  @Comment("")
  @AllowNull(false)
  @Column
  userId: number; 

  @BelongsTo(() => User)
  user: User; 
  */
}
