/* eslint-disable max-classes-per-file */
import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  BeforeCreate,
  BeforeUpdate,
  PrimaryKey,
  AutoIncrement,
  Default,
  HasMany,
  BelongsToMany,
  ForeignKey,
  BelongsTo,
  AllowNull
} from "sequelize-typescript";
import Ticket from "./Ticket";
import Queue from "./Queue";
import UserQueue from "./UserQueue";
import { Organizacion } from "./Organizacion";
import TypeTags from "./TypeTags";
import TagsQueues from "./TagsQueues";
import TicketsTags from "./TicketsTags";
import Contact from "./Contact";
import ContactsTags from "./ContactsTags";

@Table
class Tags extends Model<Tags> {
  @PrimaryKey
  @AutoIncrement
 @Column({ field: "idTag" })
  idTag: number;

  // Relacion Tags -> Organización
  @ForeignKey(() => Organizacion)
  @Column
  organizacion: number;

  @BelongsTo(() => Organizacion)
  organizacionData: Organizacion;

  // Relacion Tags -> TypeTag
  @ForeignKey(() => TypeTags)
  @Column
  idTypeTag: number;

  @BelongsTo(() => TypeTags)
  typeTag: TypeTags;

  @Column
  tag: string;

  @Column
  tag_es: string;

  @Default(true)
  @Column
  active: boolean;

  @Column
  icon: string;

  @Column
  color: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  // Relacion para identificar relacion con el departamentos (Uno a muchos).
  @BelongsToMany(() => Queue, () => TagsQueues)
  queues: Queue[];

  // Relacion para identificar relacion con el ticket (Uno a muchos).
  @BelongsToMany(() => Ticket, () => TicketsTags)
  tickets: Ticket[];

  // Relacion para identificar relacion con el contacto (Uno a muchos).
  @BelongsToMany(() => Contact, () => ContactsTags)
  contacts: Contact[];

  // las dos propiedades de arriba son para hacer inlcudes en las consultas
  // pero hay  un problema con el include, al momento de intentar usar la propiedad limit
  // no funciona, por lo que se debe hacer la consulta por separado
  // y luego hacer el include de la propiedad que se desea
  // para esto vamos a crear un metodo personalizado en el modelo
  // para que nos devuelva la consulta con el include

  // metodo getTickets

  @AllowNull(true)
  @Column({
    type: DataType.JSON
  })
  actions: object;

  @Column
  order: number;
}

export default Tags;
