/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
  BelongsToMany,
} from 'sequelize-typescript';
import User from './User';
import CustomFieldsData from './CustomFieldsData';
import Tags from './Tags';
import AccountTags from './AccountTags';

@Table({
  tableName: 'Accounts',
  timestamps: true,
})
class Accounts extends Model<Accounts> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  website: string;

   @Column
  primaryContactId: number ;


  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  phone: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  address: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  city: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  state: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  postalCode: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  country: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  ownerId: number;

  @BelongsTo(() => User)
  owner: User;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'organizacionId',
  })
  organizacionId: number;


  @BelongsToMany(() => Tags, () => AccountTags)
  tags: Tags[];


  @HasMany(() => CustomFieldsData, 'entityId')
  customFieldsData: CustomFieldsData[];

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;
}

export default Accounts;
