import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
  PrimaryKey,
  AutoIncrement,
  BelongsTo,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';
import SourceInformation from './SourceInformation';
import Whatsapp from './Whatsapp';

@Table
class Template extends Model<Template> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: number;

  @Column
  message: string;

  @ForeignKey(() => SourceInformation)
  @Column
  idSourceInformation: number;

  @BelongsTo(() => SourceInformation)
  sourceInformation: SourceInformation;

  @Column
  header: string;

  @Column
  headerFormat: string;

  @Column
  footer: string;

  @Column
  language: string;

  @Column
  nameTemplateMeta: string;

  @Column
  category: string;

  @Column
  status: string;

  @Column
  idMeta: string;

  @Column
  reason: string;

  @ForeignKey(() => Whatsapp)
  @Column
  idWhatsapp: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  /*   @ForeignKey(() => Queue)
  @Column
  whatsappId: number; */

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Template;
