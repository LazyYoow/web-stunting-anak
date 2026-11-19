import {
  index,
  mysqlEnum,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";
import { idColumn, timestamps } from "./common";
import { screeningRecords } from "./screenings";
import { users } from "./users";

export const aiConversations = mysqlTable(
  "ai_conversations",
  {
    id: idColumn(),
    screeningId: varchar("screening_id", { length: 36 })
      .notNull()
      .references(() => screeningRecords.id, { onDelete: "cascade" }),
    ownerId: varchar("owner_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    ownerRole: mysqlEnum("owner_role", ["mahasiswa", "dosen"]).notNull(),
    title: varchar("title", { length: 191 }).notNull(),
    contextSummary: text("context_summary").notNull(),
    ...timestamps(),
  },
  (table) => [
    index("ai_conversations_screening_updated_idx").on(
      table.screeningId,
      table.updatedAt,
    ),
    index("ai_conversations_owner_idx").on(table.ownerId),
  ],
);

export const aiMessages = mysqlTable(
  "ai_messages",
  {
    id: idColumn(),
    conversationId: varchar("conversation_id", { length: 36 })
      .notNull()
      .references(() => aiConversations.id, { onDelete: "cascade" }),
    role: mysqlEnum("role", ["user", "assistant"]).notNull(),
    content: text("content").notNull(),
    createdAt: timestamps().createdAt,
  },
  (table) => [
    index("ai_messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  ],
);
