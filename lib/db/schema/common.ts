import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { datetime, varchar } from "drizzle-orm/mysql-core";

export function idColumn() {
  return varchar("id", { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID());
}

export function timestamps() {
  return {
    createdAt: datetime("created_at", { mode: "date", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    updatedAt: datetime("updated_at", { mode: "date", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)`),
  };
}
