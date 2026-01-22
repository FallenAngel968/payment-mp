/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Model,
  Table,
  Column,
  DataType,
  Index,
  Sequelize,
  ForeignKey,
  HasMany,
} from 'sequelize-typescript';
import Message from './Message';

export interface StoriesAttributes {
  id: string;
  url?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

@Table({ tableName: 'Stories', timestamps: true })
export class Stories
  extends Model<StoriesAttributes, StoriesAttributes>
  implements StoriesAttributes
{
  @Column({ primaryKey: true, type: DataType.STRING(255) })
  @Index({ name: 'PRIMARY', using: 'BTREE', order: 'ASC', unique: true })
  id!: string;

  @Column({ allowNull: true, type: DataType.STRING })
  url?: string;

  @Column({ allowNull: true, type: DataType.DATE })
  createdAt?: Date;

  @Column({ allowNull: true, type: DataType.DATE })
  updatedAt?: Date;

  @HasMany(() => Message, { foreignKey: 'storyId' })
  Messages?: Message[];
}
