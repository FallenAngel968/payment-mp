import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  Unique,
  Default,
  HasMany,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import Contact from './Contact';
import CustomFields from './CustomFields';
import Tags from './Tags';
import User from './User';
import Accounts from './Accounts';
import Module  from './Module';

@Table
class CustomFieldsData extends Model<CustomFieldsData> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idCustomFieldsData: number;

  // Relacion con CustomFields
  @ForeignKey(() => CustomFields)
  @Column
  idCustomField: number;

  @BelongsTo(() => CustomFields)
  customField: CustomFields;

  // Relacion con contacto
  @ForeignKey(() => Contact)
  @Column
  idContact: number;

  @BelongsTo(() => Contact)
  contact: Contact;

   // --- NUEVAS COLUMNAS POLIMÓRFICAS ---
  @ForeignKey(() => Module)
  @AllowNull(true)
  @Column
  idModule: number;

  @BelongsTo(() => Module)
  module: Module;

  @ForeignKey(() => Accounts)
  @Column
  entityId: number;

  @BelongsTo(() => Accounts)
  accountCustomFields: Accounts;


  @Column
  value: string;
}

export default CustomFieldsData;
