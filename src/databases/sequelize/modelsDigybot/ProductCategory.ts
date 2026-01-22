/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import Product from './Product';
import Category from './Category';

@Table({ tableName: 'ProductCategory' })
class ProductCategory extends Model<ProductCategory> {
  @ForeignKey(() => Product)
  @Column
  productId: number;

  @BelongsTo(() => Product)
  product: Product;

  @ForeignKey(() => Category)
  @Column
  categoryId: number;

 

  @BelongsTo(() => Category)
  category: Category;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ProductCategory;
