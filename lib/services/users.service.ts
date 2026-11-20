import "server-only";

import type {
  PageRequest,
  UserRepository,
} from "@/lib/repositories/contracts";
import { isUserRole, type UserRole } from "@/types/user";
import { ActorAccess } from "./access-control";
import { ForbiddenError, NotFoundError, ValidationError } from "./errors";
import { normalizePage, requireText, requireUuid } from "./validation";

export class UsersService {
  private readonly access: ActorAccess;

  constructor(private readonly users: UserRepository) {
    this.access = new ActorAccess(users);
  }

  async getById(actorId: string, userId: string) {
    const actor = await this.access.requireActor(actorId);
    const targetId = requireUuid(userId, "userId");
    if (actor.role !== "admin" && actor.id !== targetId) {
      throw new ForbiddenError();
    }

    const user = await this.users.findById(targetId);
    if (!user) {
      throw new NotFoundError("Pengguna tidak ditemukan.");
    }

    return user;
  }

  async findByEmail(actorId: string, email: string) {
    await this.access.requireRole(actorId, "admin");
    const normalizedEmail = requireText(email, "email", 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new ValidationError("email tidak valid.");
    }

    const user = await this.users.findByEmail(normalizedEmail);
    if (!user) {
      throw new NotFoundError("Pengguna dengan email tersebut tidak ditemukan.");
    }

    return user;
  }

  async findByIds(actorId: string, userIds: readonly string[]) {
    await this.access.requireRole(actorId, "admin");
    if (userIds.length > 100) {
      throw new ValidationError("Maksimal 100 user ID dapat dicari sekaligus.");
    }

    const ids = userIds.map((id) => requireUuid(id, "userId"));
    return this.users.findByIds(ids);
  }

  async listByRole(
    actorId: string,
    role: UserRole,
    page?: Partial<PageRequest>,
  ) {
    await this.access.requireRole(actorId, "admin");
    if (!isUserRole(role)) {
      throw new ValidationError("role pengguna tidak valid.");
    }

    return this.users.listByRole(role, normalizePage(page));
  }
}
