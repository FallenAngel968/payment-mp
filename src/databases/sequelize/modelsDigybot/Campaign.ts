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

import { Organizacion } from './Organizacion';

import Whatsapp from './Whatsapp';

@Table
class Campaign extends Model<Campaign> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idCampaign: number;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @Column
  name: string;

  @Column(DataType.TEXT)
  body: string;

  @Column
  totalContacts: number;

  @Column
  counter: number;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @Column
  urlReport: string;

  @Column
  active: boolean;

  @Column
  pid: number;

  @Column
  finalized: boolean;

  @Column
  fileData: string;

  @Column
  cancel: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @Column
  schedulerDate: Date;
}

export default Campaign;
