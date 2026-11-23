import "server-only";

import type {
  LearningMaterialFilters,
  LearningMaterialRepository,
  PageRequest,
  UserRepository,
} from "@/lib/repositories/contracts";
import type { DatabaseLearningMaterial } from "@/types/database";
import { ActorAccess } from "./access-control";
import {
  ForbiddenError,
  mapDatabaseConflict,
  NotFoundError,
  ValidationError,
} from "./errors";
import {
  normalizePage,
  requireDate,
  requirePositiveInteger,
  requireSlug,
  requireStringArray,
  requireText,
  requireUuid,
} from "./validation";

type MaterialDocumentType = DatabaseLearningMaterial["documentType"];
type MaterialInput = Pick<
  DatabaseLearningMaterial,
  | "slug"
  | "title"
  | "description"
  | "fullDescription"
  | "category"
  | "publishedAt"
  | "readingDuration"
  | "summary"
  | "documentType"
  | "fileName"
  | "fileSize"
  | "fileUrl"
>;
type MaterialUpdate = Partial<Omit<MaterialInput, "slug">>;

export class LearningMaterialsService {
  private readonly access: ActorAccess;

  constructor(
    private readonly materials: LearningMaterialRepository,
    users: UserRepository,
  ) {
    this.access = new ActorAccess(users);
  }

  async list(
    actorId: string,
    filters: LearningMaterialFilters = {},
    page?: Partial<PageRequest>,
  ) {
    await this.access.requireActor(actorId);
    return this.materials.list(
      normalizeFilters(filters),
      normalizePage(page),
    );
  }

  async listCatalog(
    filters: LearningMaterialFilters = {},
    page?: Partial<PageRequest>,
  ) {
    return this.materials.list(
      normalizeFilters(filters),
      normalizePage(page),
    );
  }

  async listCatalogCategories() {
    return this.materials.listCategories();
  }

  async getCatalogSummary() {
    return this.materials.getSummary();
  }

  async findCatalogBySlug(slug: string) {
    return this.materials.findBySlug(requireSlug(slug));
  }

  async getById(actorId: string, materialId: string) {
    await this.access.requireActor(actorId);
    const material = await this.materials.findById(
      requireUuid(materialId, "materialId"),
    );
    if (!material) {
      throw new NotFoundError("Materi tidak ditemukan.");
    }

    return material;
  }

  async getBySlug(actorId: string, slug: string) {
    await this.access.requireActor(actorId);
    const material = await this.materials.findBySlug(requireSlug(slug));
    if (!material) {
      throw new NotFoundError("Materi tidak ditemukan.");
    }

    return material;
  }

  async create(actorId: string, input: MaterialInput) {
    const author = await this.access.requireRole(actorId, "admin", "dosen");
    const normalized = normalizeMaterialInput(input);
    try {
      return await this.materials.create({
        ...normalized,
        authorId: author.id,
        authorName: author.name,
      });
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async update(
    actorId: string,
    materialId: string,
    input: MaterialUpdate,
  ) {
    const actor = await this.access.requireRole(actorId, "admin", "dosen");
    const id = requireUuid(materialId, "materialId");
    const existing = await this.materials.findById(id);
    if (!existing) {
      throw new NotFoundError("Materi tidak ditemukan.");
    }
    if (actor.role === "dosen" && existing.authorId !== actor.id) {
      throw new ForbiddenError(
        "Dosen hanya dapat mengubah materi yang ditulisnya.",
      );
    }

    const normalized = normalizeMaterialUpdate(input);
    if (Object.keys(normalized).length === 0) {
      throw new ValidationError("Setidaknya satu properti materi harus diperbarui.");
    }
    try {
      const updated = await this.materials.update(id, normalized);
      if (!updated) {
        throw new NotFoundError("Materi tidak ditemukan.");
      }
      return updated;
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async delete(actorId: string, materialId: string) {
    const actor = await this.access.requireRole(actorId, "admin", "dosen");
    const id = requireUuid(materialId, "materialId");
    const existing = await this.materials.findById(id);
    if (!existing) {
      throw new NotFoundError("Materi tidak ditemukan.");
    }
    if (actor.role === "dosen" && existing.authorId !== actor.id) {
      throw new ForbiddenError(
        "Dosen hanya dapat menghapus materi yang ditulisnya.",
      );
    }

    try {
      if (!(await this.materials.delete(id))) {
        throw new NotFoundError("Materi tidak ditemukan.");
      }
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }
}

function normalizeFilters(
  filters: LearningMaterialFilters,
): LearningMaterialFilters {
  const normalized: LearningMaterialFilters = {};
  if (filters.category !== undefined) {
    normalized.category = requireText(filters.category, "category", 100);
  }
  if (filters.documentType !== undefined) {
    normalized.documentType = requireDocumentType(filters.documentType);
  }
  if (filters.authorId !== undefined) {
    normalized.authorId = requireUuid(filters.authorId, "authorId");
  }
  if (filters.search !== undefined) {
    normalized.search = requireText(filters.search, "search", 191, {
      allowEmpty: true,
    });
  }

  return normalized;
}

function normalizeMaterialInput(input: MaterialInput): MaterialInput {
  return {
    slug: requireSlug(input.slug),
    title: requireText(input.title, "title", 191),
    description: requireText(input.description, "description", 10000, {
      allowEmpty: true,
    }),
    fullDescription: requireText(
      input.fullDescription,
      "fullDescription",
      20000,
      { allowEmpty: true },
    ),
    category: requireText(input.category, "category", 100),
    publishedAt: requireDate(input.publishedAt, "publishedAt"),
    readingDuration: requirePositiveInteger(
      input.readingDuration,
      "readingDuration",
      100000,
    ),
    summary: requireStringArray(input.summary, "summary", 100, 2000),
    documentType: requireDocumentType(input.documentType),
    fileName: normalizeNullableText(input.fileName, "fileName", 255),
    fileSize: normalizeNullableText(input.fileSize, "fileSize", 32),
    fileUrl: normalizeFileUrl(input.fileUrl),
  };
}

function normalizeMaterialUpdate(input: MaterialUpdate): MaterialUpdate {
  const normalized: MaterialUpdate = {};
  for (const field of [
    "title",
    "description",
    "fullDescription",
    "category",
    "publishedAt",
    "readingDuration",
    "summary",
    "documentType",
    "fileName",
    "fileSize",
    "fileUrl",
  ] as const) {
    const value = input[field];
    if (value === undefined) {
      continue;
    }

    switch (field) {
      case "title":
        normalized.title = requireText(value, field, 191);
        break;
      case "description":
        normalized.description = requireText(value, field, 10000, {
          allowEmpty: true,
        });
        break;
      case "fullDescription":
        normalized.fullDescription = requireText(value, field, 20000, {
          allowEmpty: true,
        });
        break;
      case "category":
        normalized.category = requireText(value, field, 100);
        break;
      case "publishedAt":
        normalized.publishedAt = requireDate(value, field);
        break;
      case "readingDuration":
        normalized.readingDuration = requirePositiveInteger(value, field, 100000);
        break;
      case "summary":
        normalized.summary = requireStringArray(value, field, 100, 2000);
        break;
      case "documentType":
        normalized.documentType = requireDocumentType(value);
        break;
      case "fileName":
        normalized.fileName = normalizeNullableText(value, field, 255);
        break;
      case "fileSize":
        normalized.fileSize = normalizeNullableText(value, field, 32);
        break;
      case "fileUrl":
        normalized.fileUrl = normalizeFileUrl(value);
        break;
    }
  }

  return normalized;
}

function requireDocumentType(value: unknown): MaterialDocumentType {
  if (value !== "PDF" && value !== "Artikel") {
    throw new ValidationError("documentType harus PDF atau Artikel.");
  }

  return value;
}

function normalizeNullableText(
  value: unknown,
  field: string,
  maxLength: number,
): string | null {
  if (value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new ValidationError(`${field} harus berupa teks atau null.`);
  }

  return requireText(value, field, maxLength, { allowEmpty: true }) || null;
}

function normalizeFileUrl(value: unknown): string | null {
  const normalized = normalizeNullableText(
    typeof value === "string" || value === null ? value : undefined,
    "fileUrl",
    2000,
  );
  if (normalized === null) {
    return null;
  }

  if (
    normalized.startsWith("/") &&
    !normalized.startsWith("//") &&
    !normalized.includes("\\") &&
    !/[\u0000-\u001f]/.test(normalized)
  ) {
    return normalized;
  }

  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    throw new ValidationError("fileUrl harus berupa path lokal atau URL HTTPS.");
  }

  if (url.protocol !== "https:") {
    throw new ValidationError("fileUrl harus menggunakan HTTPS.");
  }

  return normalized;
}
