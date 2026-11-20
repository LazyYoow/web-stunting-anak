import "server-only";

import type {
  ChildRepository,
  PageRequest,
  ScreeningRepository,
  UserRepository,
} from "@/lib/repositories/contracts";
import type { DatabaseChild } from "@/types/database";
import { ActorAccess } from "./access-control";
import { ConflictError, mapDatabaseConflict, NotFoundError, ValidationError } from "./errors";
import {
  normalizePage,
  requireDate,
  requireText,
  requireUuid,
} from "./validation";

type ChildGender = DatabaseChild["gender"];

export class ChildrenService {
  private readonly access: ActorAccess;

  constructor(
    private readonly children: ChildRepository,
    private readonly screenings: ScreeningRepository,
    users: UserRepository,
  ) {
    this.access = new ActorAccess(users);
  }

  async list(
    actorId: string,
    page?: Partial<PageRequest>,
    search?: string,
  ) {
    await this.access.requireRole(actorId, "admin");
    const normalizedSearch =
      search === undefined ? undefined : requireText(search, "search", 191, { allowEmpty: true });
    return this.children.list(normalizePage(page), normalizedSearch || undefined);
  }

  async getById(actorId: string, childId: string) {
    await this.access.requireRole(actorId, "admin");
    const child = await this.children.findById(
      requireUuid(childId, "childId"),
    );
    if (!child) {
      throw new NotFoundError("Anak tidak ditemukan.");
    }

    return child;
  }

  async getByChildCode(actorId: string, childCode: string) {
    await this.access.requireRole(actorId, "admin");
    const child = await this.children.findByChildCode(
      requireText(childCode, "childCode", 64),
    );
    if (!child) {
      throw new NotFoundError("Kode anak tidak ditemukan.");
    }

    return child;
  }

  async create(
    actorId: string,
    input: {
      childCode: string;
      name: string | null;
      birthDate: string;
      gender: ChildGender;
    },
  ) {
    await this.access.requireRole(actorId, "admin");
    const childCode = requireText(input.childCode, "childCode", 64);
    const name =
      input.name === null
        ? null
        : requireText(input.name, "name", 191, { allowEmpty: true }) || null;
    const birthDate = requireDate(input.birthDate, "birthDate");
    if (birthDate > new Date().toISOString().slice(0, 10)) {
      throw new ValidationError("birthDate tidak boleh berada di masa depan.");
    }
    const gender = requireGender(input.gender);

    try {
      return await this.children.create({ childCode, name, birthDate, gender });
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async update(
    actorId: string,
    childId: string,
    input: {
      name?: string | null;
      birthDate?: string;
      gender?: ChildGender;
    },
  ) {
    await this.access.requireRole(actorId, "admin");
    const id = requireUuid(childId, "childId");
    const updates: {
      name?: string | null;
      birthDate?: string;
      gender?: ChildGender;
    } = {};

    if (input.name !== undefined) {
      updates.name =
        input.name === null
          ? null
          : requireText(input.name, "name", 191, { allowEmpty: true }) || null;
    }
    if (input.birthDate !== undefined) {
      updates.birthDate = requireDate(input.birthDate, "birthDate");
      if (updates.birthDate > new Date().toISOString().slice(0, 10)) {
        throw new ValidationError("birthDate tidak boleh berada di masa depan.");
      }
    }
    if (input.gender !== undefined) {
      updates.gender = requireGender(input.gender);
    }
    if (Object.keys(updates).length === 0) {
      throw new ValidationError("Setidaknya satu properti anak harus diperbarui.");
    }

    const existing = await this.children.findById(id);
    if (!existing) {
      throw new NotFoundError("Anak tidak ditemukan.");
    }

    try {
      return await this.children.update(id, updates);
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async delete(actorId: string, childId: string) {
    await this.access.requireRole(actorId, "admin");
    const id = requireUuid(childId, "childId");
    if (await this.screenings.existsByChildId(id)) {
      throw new ConflictError("Anak masih memiliki riwayat skrining.");
    }

    try {
      if (!(await this.children.delete(id))) {
        throw new NotFoundError("Anak tidak ditemukan.");
      }
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }
}

function requireGender(value: unknown): ChildGender {
  if (value !== "male" && value !== "female") {
    throw new ValidationError("gender harus male atau female.");
  }

  return value;
}
