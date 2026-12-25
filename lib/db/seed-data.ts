import { createHash } from "node:crypto";
import { hashPassword } from "@/lib/auth/password";
import {
  getLecturerStudentAssignmentMappings,
  resolveCaseStudySlug,
  resolveChildCode,
  resolveLegacyChildId,
  resolveLegacyReviewId,
  resolveLegacyScreeningId,
  resolveMaterialSlug,
  resolveUserReference,
} from "@/lib/migrations/identity-mapping";
import { caseStudies as mockCaseStudies } from "@/lib/mock-data/case-studies";
import { childProfiles as mockChildProfiles } from "@/lib/mock-data/children";
import {
  initialDiscussionMessages,
  initialDiscussionRooms,
} from "@/lib/mock-data/discussions";
import { learningMaterials as mockLearningMaterials } from "@/lib/mock-data/materials";
import { screeningReviews as mockScreeningReviews } from "@/lib/mock-data/screening-reviews";
import { screeningRecords as mockScreeningRecords } from "@/lib/mock-data/screenings";
import { mockUsersByRole } from "@/lib/mock-data/users";
import type {
  NewDatabaseCaseStudy,
  NewDatabaseChild,
  NewDatabaseDiscussionMessage,
  NewDatabaseDiscussionRoom,
  NewDatabaseLearningMaterial,
  NewDatabaseLecturerStudentAssignment,
  NewDatabaseScreeningRecord,
  NewDatabaseScreeningReview,
  NewDatabaseUser,
} from "@/types/database";
import { databaseUuid, type DatabaseUuid } from "@/types/identity";
import { userRoles } from "@/types/user";

export const DEFAULT_SEED_PASSWORD = "StuntEdu2026!";

function deterministicUuid(seedKey: string): DatabaseUuid {
  const bytes = Buffer.from(
    createHash("sha1").update(seedKey).digest().subarray(0, 16),
  );
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = bytes.toString("hex");
  return databaseUuid(
    `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`,
  );
}

export async function buildInitialSeedData(
  plainPassword: string = DEFAULT_SEED_PASSWORD,
): Promise<{
  users: Array<
    Pick<NewDatabaseUser, "id" | "name" | "email" | "passwordHash" | "role"> & {
      id: DatabaseUuid;
    }
  >;
  assignments: Array<
    Pick<
      NewDatabaseLecturerStudentAssignment,
      "id" | "lecturerId" | "studentId"
    > & {
      id: DatabaseUuid;
    }
  >;
  children: Array<
    Omit<NewDatabaseChild, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
      ownerStudentId: DatabaseUuid | null;
    }
  >;
  screeningRecords: Array<
    Omit<NewDatabaseScreeningRecord, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
    }
  >;
  screeningReviews: Array<
    Omit<NewDatabaseScreeningReview, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
    }
  >;
  learningMaterials: Array<
    Omit<NewDatabaseLearningMaterial, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
    }
  >;
  caseStudies: Array<
    Omit<NewDatabaseCaseStudy, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
    }
  >;
  discussionRooms: Array<
    NewDatabaseDiscussionRoom & {
      id: DatabaseUuid;
      createdAt: Date;
      updatedAt: Date;
    }
  >;
  discussionMessages: Array<
    NewDatabaseDiscussionMessage & {
      id: DatabaseUuid;
      createdAt: Date;
      updatedAt: Date;
    }
  >;
}> {
  const passwordHash = await hashPassword(plainPassword);

  const users = userRoles.map((role) => {
    const account = mockUsersByRole[role];
    return {
      id: account.id,
      name: account.name,
      email: account.email.trim().toLowerCase(),
      passwordHash,
      role: account.role,
    };
  });

  const assignments = getLecturerStudentAssignmentMappings()
    .filter((item) => item.status === "mapped")
    .map((item) => ({
      id: deterministicUuid(
        `stuntedu:lecturer-student:${item.lecturerId}:${item.studentId}`,
      ),
      lecturerId: item.lecturerId,
      studentId: item.studentId,
    }));

  // Map screenings whose studentId resolves to a real seeded account (never inventing unmapped mock users)
  const ownerStudentByChildUuid = new Map<DatabaseUuid, DatabaseUuid>();
  const screeningRecords: Array<
    Omit<NewDatabaseScreeningRecord, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
    }
  > = [];

  for (const item of mockScreeningRecords) {
    const studentRes = resolveUserReference(item.studentId);
    const childRes = resolveLegacyChildId(item.childId);
    const screeningRes = resolveLegacyScreeningId(item.id);

    if (
      studentRes.status !== "mapped" ||
      childRes.status !== "mapped" ||
      screeningRes.status !== "mapped"
    ) {
      continue;
    }

    if (!ownerStudentByChildUuid.has(childRes.databaseId)) {
      ownerStudentByChildUuid.set(childRes.databaseId, studentRes.databaseId);
    }

    screeningRecords.push({
      id: screeningRes.databaseId,
      childId: childRes.databaseId,
      studentId: studentRes.databaseId,
      examinationDate: item.examinationDate,
      weight: item.weight,
      height: item.height,
      measurementMethod: item.measurementMethod,
      breastfeedingHistory: item.breastfeedingHistory,
      dietaryPattern: item.dietaryPattern,
      diseaseHistory: item.diseaseHistory,
      sanitationCondition: item.sanitationCondition,
      socioeconomicCondition: item.socioeconomicCondition,
      observationNotes: item.observationNotes,
      reviewStatus: item.reviewStatus,
    });
  }

  const children = mockChildProfiles.map((child) => {
    const codeResolution = resolveChildCode(child.code);
    const id =
      codeResolution.status === "mapped"
        ? codeResolution.databaseId
        : deterministicUuid(`stuntedu:child:${child.code}`);

    return {
      id,
      childCode: child.code,
      name: child.name,
      birthDate: child.birthDate,
      gender: child.gender,
      ownerStudentId: ownerStudentByChildUuid.get(id) ?? null,
    };
  });

  const seededScreeningIds = new Set(screeningRecords.map((item) => item.id));
  const screeningReviews: Array<
    Omit<NewDatabaseScreeningReview, "createdAt" | "updatedAt"> & {
      id: DatabaseUuid;
    }
  > = [];

  for (const review of mockScreeningReviews) {
    const reviewRes = resolveLegacyReviewId(review.id);
    const screeningRes = resolveLegacyScreeningId(review.screeningId);
    const lecturerRes = resolveUserReference(review.lecturerId);

    if (
      reviewRes.status !== "mapped" ||
      screeningRes.status !== "mapped" ||
      lecturerRes.status !== "mapped" ||
      !seededScreeningIds.has(screeningRes.databaseId)
    ) {
      continue;
    }

    screeningReviews.push({
      id: reviewRes.databaseId,
      screeningId: screeningRes.databaseId,
      lecturerId: lecturerRes.databaseId,
      feedback: review.feedback,
      riskFactorFeedback: review.riskFactorFeedback,
      recommendation: review.recommendation,
      followUpQuestions: review.followUpQuestions,
      status: review.status,
    });
  }

  const seededDosen = mockUsersByRole.dosen;
  const learningMaterials = mockLearningMaterials.map((item) => {
    const slugResolution = resolveMaterialSlug(item.slug);
    const id =
      slugResolution.status === "mapped"
        ? slugResolution.databaseId
        : deterministicUuid(`stuntedu:learning-material:${item.slug}`);
    const isSeededDosenAuthor = item.author.trim() === seededDosen.name;

    return {
      id,
      slug: item.slug,
      title: item.title,
      description: item.description,
      fullDescription: item.fullDescription,
      category: item.category,
      authorId: isSeededDosenAuthor ? seededDosen.id : null,
      authorName: item.author,
      publishedAt: item.publishedAt,
      readingDuration: item.readingDuration,
      summary: item.summary,
      documentType: item.documentType,
      fileName: item.fileName ?? null,
      fileSize: item.fileSize ?? null,
      fileUrl: item.fileUrl ?? null,
    };
  });

  const caseStudies = mockCaseStudies.map((item) => {
    const slugResolution = resolveCaseStudySlug(item.slug);
    const id =
      slugResolution.status === "mapped"
        ? slugResolution.databaseId
        : deterministicUuid(`stuntedu:case-study:${item.slug}`);
    const isSeededDosenAuthor = item.author.trim() === seededDosen.name;

    return {
      id,
      slug: item.slug,
      title: item.title,
      description: item.description,
      category: item.category,
      difficulty: item.difficulty,
      authorId: isSeededDosenAuthor ? seededDosen.id : null,
      authorName: item.author,
      publishedAt: item.publishedAt,
      estimatedDuration: item.estimatedDuration,
      background: item.background,
      caseDescription: item.caseDescription,
      supportingData: item.supportingData,
      riskFactors: item.riskFactors,
      analysisQuestions: item.analysisQuestions,
      discussion: item.discussion,
      recommendations: item.recommendations,
      references: item.references,
      status: "published" as const,
    };
  });

  const roomIdBySeedKey = new Map<string, DatabaseUuid>();
  const discussionRooms = initialDiscussionRooms.map((item) => {
    const id = deterministicUuid(`stuntedu:discussion-room:${item.seedKey}`);
    roomIdBySeedKey.set(item.seedKey, id);

    return {
      id,
      title: item.title,
      description: item.description,
      topic: item.topic,
      createdBy: mockUsersByRole[item.creatorRole].id,
      isLocked: item.isLocked,
      createdAt: new Date(item.createdAtIso),
      updatedAt: new Date(item.updatedAtIso),
    };
  });

  const discussionMessages = initialDiscussionMessages.map((item) => {
    const roomId = roomIdBySeedKey.get(item.roomSeedKey);
    if (!roomId) {
      throw new Error(`Missing room seed key ${item.roomSeedKey}`);
    }
    const createdAt = new Date(item.createdAtIso);

    return {
      id: deterministicUuid(`stuntedu:discussion-message:${item.seedKey}`),
      roomId,
      senderId: mockUsersByRole[item.senderRole].id,
      messageType: item.messageType,
      content: item.content,
      createdAt,
      updatedAt: createdAt,
    };
  });

  return {
    users,
    assignments,
    children,
    screeningRecords,
    screeningReviews,
    learningMaterials,
    caseStudies,
    discussionRooms,
    discussionMessages,
  };
}
