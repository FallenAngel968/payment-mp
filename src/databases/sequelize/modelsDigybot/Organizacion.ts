import {
  Model,
  Table,
  Column,
  AllowNull,
  AutoIncrement,
  Default,
  PrimaryKey,
  Comment,
  DataType,
  HasOne,
} from 'sequelize-typescript';
import StripeAccounts from './StripeAccounts';

@Table({ tableName: 'organizacion' })
export class Organizacion extends Model<Organizacion> {
  @Comment('')
  @AllowNull(false)
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Comment('')
  @AllowNull(false)
  @Column
  nombre: string;

  @Comment('')
  @AllowNull(true)
  @Column
  direccion?: string;

  @Default(true)
  @Column
  newOrganizacion: boolean;

  @Column(DataType.TEXT)
  tokenDigybotMeta: string;

  @Column
  suscriptionId: number;

  @HasOne(() => StripeAccounts, {
    foreignKey: 'organizationId',
  })
  stripeAccount: StripeAccounts;
}
