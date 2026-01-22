import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';

@Table({ tableName: 'TypeTags' })
class TypeTags extends Model<TypeTags> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idTypeTag: number;

  @Column
  module: string;
}

export default TypeTags;
