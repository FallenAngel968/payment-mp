import {
  Model,
  Table,
  Column,
  DataType,
  Index,
  Sequelize,
  ForeignKey,
} from 'sequelize-typescript';

export interface SuscriptionDiscounts {
  id: number;
  discountId: string;
  name: string;
  percentOff: number;
  amountOff: number;
  duration: string;
  maxRedemptions: number;
  expirationDate: Date;
  active: boolean;
}

@Table({
  tableName: 'SuscriptionDiscounts',
  timestamps: true,
  createdAt: false,
  updatedAt: false,
})
export class SuscriptionDiscounts
  extends Model<SuscriptionDiscounts, SuscriptionDiscounts>
  implements SuscriptionDiscounts
{
  @Column({
    primaryKey: true,
    type: DataType.INTEGER,
  })
  @Index({
    name: 'PRIMARY',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  id!: number;

  @Column({
    field: 'discountId',
    type: DataType.STRING,
  })
  discountId: string;

  @Column({
    field: 'name',
    type: DataType.STRING,
  })
  name: string;

  @Column({
    field: 'percentOff',
    type: DataType.NUMBER,
  })
  percentOff: number;

  @Column({
    field: 'amountOff',
    type: DataType.NUMBER,
  })
  amountOff: number;

  @Column({
    field: 'duration',
    type: DataType.STRING,
  })
  duration: string;

  @Column({
    field: 'maxRedemptions',
    type: DataType.NUMBER,
  })
  maxRedemptions: number;

  @Column({
    field: 'expirationDate',
    type: DataType.DATE,
  })
  expirationDate: Date;

  @Column({
    field: 'active',
    type: DataType.BOOLEAN,
  })
  active: boolean;
}
