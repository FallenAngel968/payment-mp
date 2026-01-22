import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey,
  PrimaryKey,
  AutoIncrement,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import Ticket from './Ticket';
import Whatsapp from './Whatsapp';

@Table({ tableName: 'SourceInformation' })
class SourceInformation extends Model<SourceInformation> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idSourceInformation: number;

  @Column
  value: string;
}

export default SourceInformation;
