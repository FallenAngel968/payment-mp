import {
  Model,
  Table,
  Column,
  DataType,
  Index,
  Sequelize,
  ForeignKey,
  AutoIncrement,
} from 'sequelize-typescript';

export interface PaymentMethodsAttributes {
  id: number;
  organizacionId?: number;
  tipo?: string;
  token?: string;
  isDefault?: number;
  name?: string;
  lastname?: string;
  email?: string;
}

@Table({
  tableName: 'Payment_methods',
  timestamps: true,
  updatedAt: false,
  createdAt: false,
})
export class PaymentMethods
  extends Model<PaymentMethodsAttributes, PaymentMethodsAttributes>
  implements PaymentMethodsAttributes
{
  @AutoIncrement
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
    allowNull: true,
    type: DataType.INTEGER,
  })
  @Index({
    name: 'organizacionId',
    using: 'BTREE',
    order: 'ASC',
    unique: false,
  })
  organizacionId?: number;

  @Column({
    allowNull: true,
    type: DataType.STRING(255),
  })
  tipo?: string;

  @Column({
    allowNull: true,
    type: DataType.STRING(255),
  })
  token?: string;

  @Column({
    field: 'is_default',
    allowNull: true,
    type: DataType.TINYINT,
  })
  isDefault?: number;

  @Column({
    field: 'name',
    allowNull: true,
    type: DataType.STRING,
  })
  name?: string;

  @Column({
    field: 'lastname',
    allowNull: true,
    type: DataType.STRING,
  })
  lastname?: string;

  @Column({
    field: 'email',
    allowNull: true,
    type: DataType.STRING,
  })
  email?: string;
}
