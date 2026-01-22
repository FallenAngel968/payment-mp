import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
  Unique,
  AfterCreate
} from "sequelize-typescript";
import Account from "./Accounts";
import Tags from "./Tags";
import axios from "axios";

@Table({ tableName: "AccountTags" })
class AccountTags extends Model<AccountTags> {
  @PrimaryKey
  @AutoIncrement
  @Column
  idAccountTag: number;

  @ForeignKey(() => Account)
  @Unique("account_tag_unique")
  @Column
  accountId: number;

  @BelongsTo(() => Account)
  account: Account;

  @ForeignKey(() => Tags)
  @Unique("account_tag_unique")
  @Column
  tagId: number;

  @BelongsTo(() => Tags, { foreignKey: "tagId", as: "tag" })
  tag: Tags;

  @CreatedAt
  @Column
  createdAt: Date;

  @UpdatedAt
  @Column
  updatedAt: Date;


  @AfterCreate
    static async createContactTag(instance: AccountTags, options?: any) {
      try {
        const tag = await Tags.findOne({
          where: { idTag: instance.tagId }
        });
        console.log("Actions tag", tag?.actions);
        if (tag?.actions) {
          // Enviar por POST sin bloquear (fire-and-forget). Si hay transacción, hacerlo tras el commit.
          const send = () =>
            axios
              .post(`${process.env.BACKEND_URL}/followup-response`, {
                actions: tag.actions,
                idContact: instance.accountId,
                idFollowUp: null,
                idModule: 3
              })
              .catch(error => {
                console.log("axios -- Error SendActionsService", error);
              });
  
          if (options?.transaction && typeof options.transaction.afterCommit === "function") {
            options.transaction.afterCommit(() => {
              void send();
            });
          } else {
            void send();
          }
        }
      } catch (error) {
        console.error("Error creating contact tag:", error);
      }
    }



}

export default AccountTags;
