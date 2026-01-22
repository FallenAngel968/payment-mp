/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  Default,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
  HasMany,
  HasOne,
  DataType,
} from 'sequelize-typescript';
import Queue from './Queue';
import { Organizacion } from './Organizacion';
import ProductQueue from './ProductQueue';
import ProductPrice from './ProductPrices';
import ProductField from './ProductField';
import PreloadedFile from './PreloadedFile';
import ProductCategory from './ProductCategory';
import Category from './Category';

@Table({ tableName: 'Product' })
class Product extends Model<Product> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  stock: number;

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

  @BelongsToMany(() => Queue, () => ProductQueue)
  queues: Queue[];

  @BelongsToMany(() => Category, () => ProductCategory)
  categories: Category[];

  @HasMany(() => ProductPrice, {
    foreignKey: 'idProduct',
  })
  prices: ProductPrice[];

  @HasMany(() => ProductField, {
    foreignKey: 'organizacionId',
    sourceKey: 'organizacionId',
  })
  fields: ProductField[];

  // Agregar relacion con organizacion
  @ForeignKey(() => PreloadedFile)
  @Column
  fileId: number;

  @Column
  shopifyId: string;

  @Column
  status: string;

  @Column
  description: string;

  @Column
  url: string;

  @Column({
    type: DataType.ENUM('one-time', 'recurring'),
    allowNull: false,
    defaultValue: 'one-time',
  })
  productType: string;

  @Column({
    type: DataType.ENUM(
      'weekly',
      'monthly',
      'quarterly',
      'semiannual',
      'annual',
    ),
    allowNull: true,
    defaultValue: null,
  })
  billingPeriod: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  stripeIdProduct: string;

  @BelongsTo(() => PreloadedFile)
  preloadedFile: PreloadedFile;
}

export default Product;
