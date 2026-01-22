/* eslint-disable @typescript-eslint/ban-types */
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
import { Organizacion } from './Organizacion';
import Queue from './Queue';
import Setting from './Setting';
import SourceInformation from './SourceInformation';
import Ticket from './Ticket';
import WhatsappQueue from './WhatsappQueue';

@Table
class Whatsapp extends Model<Whatsapp> {
  [x: string]: {};

  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @AllowNull
  @Unique
  @Column(DataType.TEXT)
  name: string;

  @Column(DataType.TEXT)
  session: string;

  @Column(DataType.TEXT)
  qrcode: string;

  @Column
  status: string;

  @Column
  battery: string;

  @Column
  plugged: boolean;

  @Column
  retries: number;

  @Column
  number: string;

  @Column
  phoneNumberId: string;

  @Column
  tokenDigybot: string;

  @Column
  tokenMeta: string;

  @Column
  whatsappBussinesId: string;

  // Agregar relacion con organizacion
  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @ForeignKey(() => SourceInformation)
  @Column
  idSourceInformation: number;

  @BelongsTo(() => SourceInformation)
  sourceInformation: SourceInformation;

  @Column(DataType.TEXT)
  multiGreetingMessage: string;

  @Column(DataType.TEXT)
  farewellMessage: string;

  @Default(false)
  @AllowNull
  @Column
  isDefault: boolean;

  @Default(true)
  @Column
  active: boolean;

  @Column
  pageIdMeta: string;

  @Column
  pageIdInstagramMeta: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @BelongsToMany(() => Queue, () => WhatsappQueue)
  queues: Array<Queue & { WhatsappQueue: WhatsappQueue }>;

  @HasMany(() => Setting)
  settings: Array<Setting>;

  @HasMany(() => WhatsappQueue)
  whatsappQueues: WhatsappQueue[];

  whatsapp: {};
}

export default Whatsapp;
