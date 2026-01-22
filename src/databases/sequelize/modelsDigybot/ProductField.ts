/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  HasMany,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';
import ProductFieldData from './ProductFieldsData';

@Table({ tableName: 'ProductFields' })
class ProductField extends Model<ProductField> {
  [x: string]: any;

  @PrimaryKey
  @AutoIncrement
  @Column
  idProductField: number;

  @Column
  name: string;

  @Column
  type: string;

  @HasMany(() => ProductFieldData, {
    foreignKey: 'idProductField',
  })
  productFieldData: ProductFieldData[];

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;
}

export default ProductField;
