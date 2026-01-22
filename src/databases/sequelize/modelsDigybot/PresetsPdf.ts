import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  ForeignKey,
  BelongsTo,
  DataType,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';

@Table({ timestamps: false })
class PresetsPdf extends Model<PresetsPdf> {
  @PrimaryKey
  @Column({ autoIncrement: true })
  id: number;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @Column
  name: string;

  @Column({ type: DataType.JSON })
  elements: object;

  @Column({ type: DataType.JSON })
  pdfPreset: object;

  @Column
  idSourceInformation: number;

  @Column({ type: DataType.JSON })
  dataSource: object;
}

export default PresetsPdf;
