/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  CreatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  Default,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
  HasMany,
  HasOne,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';
@Table({ tableName: 'Payment', timestamps: true, updatedAt: false })
class Payment extends Model<Payment> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  status: string;

  @Column
  invoice_pdf: string;

  @Column
  amount: number;

  @Column
  expiresAt: Date;

  @CreatedAt
  createdAt: Date;

  // Agregar relacion con organizacion
  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @Column
  suscriptionId: number;
}

export default Payment;
