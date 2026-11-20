import "server-only";

import type {
  LecturerStudentAssignmentRepository,
  PageRequest,
  ScreeningRepository,
  ScreeningReviewRepository,
  UserRepository,
} from "@/lib/repositories/contracts";
import type { DatabaseScreeningReview } from "@/types/database";
import { AccessControl } from "./access-control";
import {
  ForbiddenError,
  mapDatabaseConflict,
  NotFoundError,
  ValidationError,
} from "./errors";
import {
  normalizePage,
  requireText,
  requireUuid,
} from "./validation";

type ReviewStatus = DatabaseScreeningReview["status"];

type ReviewInput = Pick<
  DatabaseScreeningReview,
  | "feedback"
  | "riskFactorFeedback"
  | "recommendation"
  | "followUpQuestions"
  | "status"
>;

export class ScreeningReviewsService {
  private readonly access: AccessControl;

  constructor(
    private readonly reviews: ScreeningReviewRepository,
    private readonly screenings: ScreeningRepository,
    users: UserRepository,
    private readonly assignments: LecturerStudentAssignmentRepository,
  ) {
    this.access = new AccessControl(users, assignments, screenings);
  }

  async listByScreening(
    actorId: string,
    screeningId: string,
    page?: Partial<PageRequest>,
  ) {
    const actor = await this.access.requireActor(actorId);
    const { screeningId: id } = await this.access.requireScreeningAccess(
      actor,
      screeningId,
    );
    return this.reviews.listByScreening(id, normalizePage(page));
  }

  async listMyReviews(actorId: string, page?: Partial<PageRequest>) {
    const actor = await this.access.requireRole(actorId, "dosen", "admin");
    const studentIds =
      actor.role === "dosen"
        ? await this.assignments.findStudentIdsByLecturer(actor.id)
        : undefined;
    return this.reviews.listByLecturer(
      actor.id,
      normalizePage(page),
      studentIds,
    );
  }

  async createOrUpdate(
    actorId: string,
    screeningId: string,
    input: ReviewInput,
  ) {
    const lecturer = await this.access.requireRole(actorId, "dosen");
    const { screeningId: id, screening } =
      await this.access.requireScreeningAccess(lecturer, screeningId);
    if (!(await this.assignments.exists(lecturer.id, screening.studentId))) {
      throw new ForbiddenError();
    }

    const normalized = normalizeReviewInput(input);
    const existing = await this.reviews.findByScreeningAndLecturer(
      id,
      lecturer.id,
    );
    try {
      if (existing) {
        const updated = await this.reviews.update(existing.id, normalized);
        if (!updated) {
          throw new NotFoundError("Review tidak ditemukan.");
        }
        return updated;
      }

      return await this.reviews.create({
        screeningId: id,
        lecturerId: lecturer.id,
        ...normalized,
      });
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async update(
    actorId: string,
    reviewId: string,
    input: Partial<ReviewInput>,
  ) {
    const lecturer = await this.access.requireRole(actorId, "dosen");
    const id = requireUuid(reviewId, "reviewId");
    const existing = await this.reviews.findById(id);
    if (!existing) {
      throw new NotFoundError("Review tidak ditemukan.");
    }
    if (existing.lecturerId !== lecturer.id) {
      throw new ForbiddenError();
    }
    const { screening } = await this.access.requireScreeningAccess(
      lecturer,
      existing.screeningId,
    );
    if (!(await this.assignments.exists(lecturer.id, screening.studentId))) {
      throw new ForbiddenError();
    }

    const normalized = normalizeReviewInput(input, true);
    if (Object.keys(normalized).length === 0) {
      throw new ValidationError("Setidaknya satu properti review harus diperbarui.");
    }

    try {
      const updated = await this.reviews.update(id, normalized);
      if (!updated) {
        throw new NotFoundError("Review tidak ditemukan.");
      }
      return updated;
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async delete(actorId: string, reviewId: string) {
    const actor = await this.access.requireRole(actorId, "dosen", "admin");
    const id = requireUuid(reviewId, "reviewId");
    const review = await this.reviews.findById(id);
    if (!review) {
      throw new NotFoundError("Review tidak ditemukan.");
    }
    if (actor.role === "dosen") {
      if (review.lecturerId !== actor.id) {
        throw new ForbiddenError();
      }
      const { screening } = await this.access.requireScreeningAccess(
        actor,
        review.screeningId,
      );
      if (!(await this.assignments.exists(actor.id, screening.studentId))) {
        throw new ForbiddenError();
      }
    }

    try {
      if (!(await this.reviews.delete(id))) {
        throw new NotFoundError("Review tidak ditemukan.");
      }
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }
}

function normalizeReviewInput(input: ReviewInput): ReviewInput;
function normalizeReviewInput(
  input: Partial<ReviewInput>,
  partial: true,
): Partial<ReviewInput>;
function normalizeReviewInput(
  input: Partial<ReviewInput>,
  partial = false,
): Partial<ReviewInput> {
  const normalized: {
    feedback?: string;
    riskFactorFeedback?: string;
    recommendation?: string;
    followUpQuestions?: string;
    status?: ReviewStatus;
  } = {};
  const fields = [
    "feedback",
    "riskFactorFeedback",
    "recommendation",
    "followUpQuestions",
  ] as const;
  for (const field of fields) {
    const value = input[field];
    if (value !== undefined) {
      normalized[field] = requireText(value, field, 10000, {
        allowEmpty: true,
      });
    } else if (!partial) {
      throw new ValidationError(`${field} wajib diisi.`);
    }
  }

  if (input.status !== undefined) {
    normalized.status = requireReviewStatus(input.status);
  } else if (!partial) {
    normalized.status = "reviewed";
  }

  return normalized;
}

function requireReviewStatus(value: unknown): ReviewStatus {
  if (
    value !== "pending" &&
    value !== "reviewed" &&
    value !== "revision_requested"
  ) {
    throw new ValidationError("status review tidak valid.");
  }

  return value;
}
