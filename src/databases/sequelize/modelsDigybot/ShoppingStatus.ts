/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  Default,
} from 'sequelize-typescript';
@Table({ tableName: 'ShoppingStatus', timestamps: true })
class ShoppingStatus extends Model<ShoppingStatus> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

   @Column
  icono: string;

   @Column
  color: string;

  @Default(true)
  @Column
  isActive: boolean;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;
}

export default ShoppingStatus;
