/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
} from 'sequelize-typescript';
import Queue from './Queue';
import Product from './Product';

@Table({ tableName: 'ProductQueue' })
class ProductQueue extends Model<ProductQueue> {
  @ForeignKey(() => Product)
  @Column
  productId: number;

  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ProductQueue;
