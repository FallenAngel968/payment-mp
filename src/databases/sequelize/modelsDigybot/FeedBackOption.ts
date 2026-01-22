import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';

@Table
class FeedBackOption extends Model<FeedBackOption> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idFeedBackOption: number;

  @Column(DataType.TEXT)
  option: string;

  @Column
  value: number;

  @Column(DataType.TEXT)
  language: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FeedBackOption;
