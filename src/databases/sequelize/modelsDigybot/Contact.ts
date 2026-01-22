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
import ContactCustomField from './ContactCustomField';
import Ticket from './Ticket';
import { Organizacion } from './Organizacion';
import ContactsTags from './ContactsTags';
import CustomFields from './CustomFields';
import CustomFieldsData from './CustomFieldsData';
import { col } from 'sequelize';
import Accounts from './Accounts';

@Table
class Contact extends Model<Contact> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @AllowNull(false)
  @Column
  number: string;

  @AllowNull(false)
  @Default('')
  @Column
  email: string;

  @Column
  profilePicUrl: string;

  @Column
  idSourceInformation: number;

  @Default(false)
  @Column
  isGroup: boolean;


   @ForeignKey(() => Accounts)
  @Column
  accountId: number;



  @BelongsTo(() => Accounts, "accountId")
  account: Accounts;


  // Relacion con la oganizacion
  @ForeignKey(() => Organizacion)
  @Column
  organizacionId: number;

  @BelongsTo(() => Organizacion)
  organizacion: Organizacion;

  @Column
  stripeCustomerId: string;

  @Column
  active: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @HasMany(() => ContactCustomField)
  extraInfo: ContactCustomField[];

  @HasMany(() => ContactsTags)
  tagsContact: ContactsTags[];

  @HasMany(() => CustomFields, {
    foreignKey: 'organizacionId',
    sourceKey: 'organizacionId',
  })
  customFields: CustomFields[];

  @HasMany(() => CustomFieldsData, { foreignKey: 'idContact' })
  customFieldsData: CustomFieldsData[];
}

export default Contact;
