/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  HasMany,
} from "sequelize-typescript";
import Queue from "./Queue";
import { Organizacion } from "./Organizacion";
import ProductQueue from "./ProductQueue";
import ProductPrice from "./ProductPrices";
import ProductField from "./ProductField";
import PreloadedFile from "./PreloadedFile";
import ProductCategory from "./ProductCategory";
import Category from "./Category";
import ProductVariants from "./ProductVariants";
import Product from "./Product";



@Table({ tableName: "ProductVariantGroups" })
class ProductVariantGroups extends Model<ProductVariantGroups> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Product)
  @Column
  productId: number;

  @Column
  name: string;

  @Column
  totalVariants: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsTo(() => Product)
  product: Product;

  @HasMany(() => ProductVariants, {
    foreignKey: "variantGroupId"
  })
  variants: ProductVariants[];
}

export default ProductVariantGroups;
