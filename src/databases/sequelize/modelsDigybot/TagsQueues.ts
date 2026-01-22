import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
} from 'sequelize-typescript';
import Queue from './Queue';
import Tags from './Tags';

@Table
class TagsQueues extends Model<TagsQueues> {
  @ForeignKey(() => Tags)
  @Column
  idTag: number;

  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default TagsQueues;
