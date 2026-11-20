import "server-only";

import { asc, count, like, or, eq } from "drizzle-orm";
import { children } from "@/lib/db/schema";
import type { DatabaseUuid } from "@/types/identity";
import type {
  ChildRecordUpdate,
  ChildRepository,
  NewChildRecord,
  PageRequest,
} from "../contracts";
import { executeQuery, newDatabaseId, pageQuery, type MySqlDatabase } from "./shared";

export class MySqlChildRepository implements ChildRepository {
  constructor(private readonly database: MySqlDatabase) {}

  async findById(id: DatabaseUuid) {
    const rows = await executeQuery(
      this.database.select().from(children).where(eq(children.id, id)).limit(1),
    );
    return rows[0];
  }

  async findByChildCode(childCode: string) {
    const rows = await executeQuery(
      this.database
        .select()
        .from(children)
        .where(eq(children.childCode, childCode))
        .limit(1),
    );
    return rows[0];
  }

  async list(page: PageRequest, search?: string) {
    const filter = search
      ? or(
          like(children.childCode, `%${search}%`),
          like(children.name, `%${search}%`),
        )
      : undefined;

    return pageQuery(
      this.database
        .select()
        .from(children)
        .where(filter)
        .orderBy(asc(children.childCode))
        .limit(page.limit)
        .offset(page.offset),
      this.database.select({ total: count() }).from(children).where(filter),
      page,
    );
  }

  async create(input: NewChildRecord) {
    const id = newDatabaseId();
    await executeQuery(this.database.insert(children).values({ ...input, id }));
    const created = await this.findById(id);
    if (!created) {
      throw new Error("Child insert succeeded but the row could not be read.");
    }

    return created;
  }

  async update(id: DatabaseUuid, input: ChildRecordUpdate) {
    if (Object.keys(input).length > 0) {
      await executeQuery(
        this.database.update(children).set(input).where(eq(children.id, id)),
      );
    }

    return this.findById(id);
  }

  async delete(id: DatabaseUuid) {
    const existing = await this.findById(id);
    if (!existing) {
      return false;
    }

    await executeQuery(
      this.database.delete(children).where(eq(children.id, id)),
    );
    return true;
  }
}
