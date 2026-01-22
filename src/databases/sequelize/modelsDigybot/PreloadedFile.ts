/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  BelongsTo,
  ForeignKey,
  HasOne,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';
import Product from './Product';

@Table
class PreloadedFile extends Model<PreloadedFile> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @AllowNull(false)
  @Column
  name: string;

  @AllowNull(false)
  @Column
  url: string;

  @Column
  size: number;

  @Column
  thumbnailUrl: string;

  @Column
  thumbnailKey: string;

  @Column
  keyaws: string;

  @AllowNull(false)
  @Column
  type: string;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasOne(() => Product, {
    foreignKey: 'fileId',
  })
  product: Product;
}

export default PreloadedFile;
