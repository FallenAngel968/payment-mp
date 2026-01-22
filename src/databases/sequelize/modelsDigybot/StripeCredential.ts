import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  DataType,
} from 'sequelize-typescript';
import { Organizacion } from './Organizacion';

@Table({
  timestamps: false,
})
class StripeCredential extends Model<StripeCredential> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Organizacion)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  organizationId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  secretKey: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  publicKey: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  webhookDigybot: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  webhookSign: string;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;
}

export default StripeCredential;
