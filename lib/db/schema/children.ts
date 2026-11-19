import {
  date,
  index,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { idColumn, timestamps } from "./common";

export const children = mysqlTable(
  "children",
  {
    id: idColumn(),
    childCode: varchar("child_code", { length: 64 }).notNull(),
    name: varchar("name", { length: 191 }),
    birthDate: date("birth_date", { mode: "string" }).notNull(),
    gender: mysqlEnum("gender", ["male", "female"]).notNull(),
    ...timestamps(),
  },
  (table) => [
    uniqueIndex("children_child_code_unique").on(table.childCode),
    index("children_birth_date_idx").on(table.birthDate),
  ],
);
