import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import FeedBack from './FeedBack';
import { Organizacion } from './Organizacion';
import Tags from './Tags';
import TagsQueues from './TagsQueues';
import User from './User';
import UserQueue from './UserQueue';

import Whatsapp from './Whatsapp';
import WhatsappQueue from './WhatsappQueue';
import Product from './Product';
import ProductQueue from './ProductQueue';

@Table
class Queue extends Model<Queue> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @AllowNull(false)
  @Column
  name: string;

  @AllowNull(false)
  @Column
  color: string;

  @AllowNull(false)
  @Column
  idBot: string;

  @Column
  productBotMessage: string;

  @Column
  productBot: boolean;

  @Column
  greetingMessage: string;

  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @ForeignKey(() => FeedBack)
  @Column
  idFeedBack: number;

  @BelongsTo(() => FeedBack)
  feedBack: FeedBack;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsToMany(() => Whatsapp, () => WhatsappQueue)
  whatsapps: Array<Whatsapp & { WhatsappQueue: WhatsappQueue }>;

  @BelongsToMany(() => User, () => UserQueue)
  users: Array<User & { UserQueue: UserQueue }>;

  @BelongsToMany(() => Tags, () => TagsQueues)
  tags: Array<Tags & { TagsQueues: TagsQueues }>;

  @BelongsToMany(() => Product, () => ProductQueue)
  products: Array<Product & { ProductQueue: ProductQueue }>;
}

export default Queue;
