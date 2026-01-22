/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';
@Table({ tableName: 'Suscription', timestamps: false })
class Suscription extends Model<Suscription> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  users: string;

  @Column
  connections: string;

  @Column
  bots_satisfaccion: number;

  @Column
  bots_faqs: number;

  @Column
  contacts: number;

  @Column
  departments: number;

  @Column
  costo_total: number;

  @Column
  currency: string;

  @Column
  reports: number;

  @Column
  products: number;

  @Column
  mobile_app: number;

  @Column
  boardTypes: number;

  @Column
  paymentInterval: string;
}

export default Suscription;
