/* eslint-disable @typescript-eslint/no-unused-vars */
import {
	Table,
	Column,
	Model,
	PrimaryKey,
	AutoIncrement,
	ForeignKey,
	HasMany,
	BelongsTo,
	HasOne
} from "sequelize-typescript";
import { Organizacion } from "./Organizacion";
import Product from "./Product";
import ProductVariants from "./ProductVariants";
import SuscriptionCurrencies from "./SuscriptionCurrencies";

@Table({ tableName: "ProductPrice" })
class ProductPrice extends Model<ProductPrice> {
	[x: string]: any;

	@PrimaryKey
	@AutoIncrement
	@Column
	idPrice: number;

	@Column
	price: number;

	@Column
	country: string;

	// Relacion con usuarios
	@ForeignKey(() => Product)
	@Column
	idProduct: number;

	@BelongsTo(() => Product, {
		foreignKey: "idProduct"
	})
	product: Product;

	@ForeignKey(() => SuscriptionCurrencies)
	@Column({ field: "currency" })
	currencyId: number;

	@BelongsTo(() => SuscriptionCurrencies)
	currency: SuscriptionCurrencies;

	@ForeignKey(() => ProductVariants)
	@Column
	variantId: number;

	@BelongsTo(() => ProductVariants, {
		foreignKey: "variantId"
	})
	productVariant: ProductVariants;
}

export default ProductPrice;
