import "server-only";

import { asc, eq, inArray } from "drizzle-orm";
import { users } from "@/lib/db/schema";
import type { UserRole } from "@/types/user";
import type {
  PageRequest,
  UserAuthRecord,
  UserRecord,
  UserRepository,
} from "../contracts";
import {
  executeQuery,
  pageQuery,
  rowCount,
  type MySqlDatabase,
} from "./shared";

const userProjection = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
};

const userAuthProjection = {
  ...userProjection,
  passwordHash: users.passwordHash,
};

export class MySqlUserRepository implements UserRepository {
  constructor(private readonly database: MySqlDatabase) {}

  async findById(id: UserRecord["id"]): Promise<UserRecord | undefined> {
    const rows = await executeQuery(
      this.database
        .select(userProjection)
        .from(users)
        .where(eq(users.id, id))
        .limit(1),
    );
    return rows[0];
  }

  async findByEmail(email: string): Promise<UserRecord | undefined> {
    const rows = await executeQuery(
      this.database
        .select(userProjection)
        .from(users)
        .where(eq(users.email, email))
        .limit(1),
    );
    return rows[0];
  }

  async findAuthByEmail(email: string): Promise<UserAuthRecord | undefined> {
    const rows = await executeQuery(
      this.database
        .select(userAuthProjection)
        .from(users)
        .where(eq(users.email, email))
        .limit(1),
    );
    return rows[0];
  }

  async findByIds(ids: readonly UserRecord["id"][]): Promise<UserRecord[]> {
    if (ids.length === 0) {
      return [];
    }

    return executeQuery(
      this.database
        .select(userProjection)
        .from(users)
        .where(inArray(users.id, [...ids])),
    );
  }

  async listByRole(
    role: UserRole,
    page: PageRequest,
  ) {
    return pageQuery(
      this.database
        .select(userProjection)
        .from(users)
        .where(eq(users.role, role))
        .orderBy(asc(users.name))
        .limit(page.limit)
        .offset(page.offset),
      this.database
        .select({ total: rowCount() })
        .from(users)
        .where(eq(users.role, role)),
      page,
    );
  }
}
