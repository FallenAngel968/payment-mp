/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import ProductField from './ProductField';
import Product from './Product';

@Table({ tableName: 'ProductFieldData' })
class ProductFieldData extends Model<ProductFieldData> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idProductFieldData: number;

  // Relacion con contacto
  @ForeignKey(() => ProductField)
  @Column
  idProductField: number;

  @ForeignKey(() => Product)
  @Column
  idProduct: number;

  @BelongsTo(() => Product, 'idProduct')
  product: Product;

  @Column
  value: string;
}

export default ProductFieldData;
