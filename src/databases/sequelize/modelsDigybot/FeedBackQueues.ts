import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
  PrimaryKey,
} from 'sequelize-typescript';
import { DataTypes } from 'sequelize/types';
import FeedBack from './FeedBack';
import Queue from './Queue';
import Tags from './Tags';

@Table
class FeedBackQueues extends Model<FeedBackQueues> {
  @PrimaryKey
  @ForeignKey(() => FeedBack)
  @Column
  idFeedBack: number;

  @PrimaryKey
  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FeedBackQueues;
