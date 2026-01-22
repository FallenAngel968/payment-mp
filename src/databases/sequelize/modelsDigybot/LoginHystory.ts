import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';

@Table({ tableName: 'LoginHistory' })
class LoginHistory extends Model<LoginHistory> {
  @PrimaryKey
  @AutoIncrement
  @Column
  login_id: number;

  /*@ForeignKey(() => Organizacion)
    @Column
    organizacionId: number;*/

  @Column
  user_id: number;

  @Column
  user_email: string;

  @Column
  user_ip: string;

  @Column
  logout_time: Date;

  @Column
  login_time: Date;

  @Column
  status: string;

  @Column
  time_seconds: number;

  @Column
  adicional: string;
}

export default LoginHistory;
