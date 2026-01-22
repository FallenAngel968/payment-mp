import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
  BelongsTo,
  PrimaryKey
} from "sequelize-typescript";
import List from "./List";
import Queue from "./Queue";

@Table({ tableName: "ListQueue" })
class ListQueue extends Model<ListQueue> {

  @ForeignKey(() => List)
  @Column
  idList: number;

  @PrimaryKey
  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsTo(() => List)
  list: List;

  @BelongsTo(() => Queue)
  queue: Queue;
}

export default ListQueue;