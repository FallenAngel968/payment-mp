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
  DataType,
} from "sequelize-typescript";
import ProductVariantGroups from "./ProductVariantGroups";
import ProductPrice from "./ProductPrices";

@Table({ tableName: "ProductVariants" })
class ProductVariants extends Model<ProductVariants> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => ProductVariantGroups)
  @Column
  variantGroupId: number;

  @Column
  value: string;

  @Column
  stock: number;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  stripeIdProduct: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsTo(() => ProductVariantGroups)
  variantGroup: ProductVariantGroups;

  @HasMany(() => ProductPrice, {
    foreignKey: "variantId"
  })
  prices: ProductPrice[];
}

export default ProductVariants;
