import {
    Table,
    Column,
    CreatedAt,
    UpdatedAt,
    Model,
    PrimaryKey,
    AutoIncrement,
    AllowNull
  } from "sequelize-typescript";

  @Table({ tableName: "Modules" })
  class Module extends Model<Module> {
    @PrimaryKey
    @AutoIncrement
    @Column
    id: number;

    @Column
    name: string;

    @Column
    name_es: string;

    @CreatedAt
    createdAt: Date;

    @UpdatedAt
    updatedAt: Date;

  }

  export default Module;
