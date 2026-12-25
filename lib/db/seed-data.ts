import { createHash } from "node:crypto";
import { hashPassword } from "@/lib/auth/password";
import {
  getLecturerStudentAssignmentMappings,
  resolveCaseStudySlug,
  resolveMaterialSlug,
} from "@/lib/migrations/identity-mapping";
import { caseStudies as mockCaseStudies } from "@/lib/mock-data/case-studies";
import { learningMaterials as mockLearningMaterials } from "@/lib/mock-data/materials";
import { mockUsersByRole } from "@/lib/mock-data/users";
import type {
  NewDatabaseCaseStudy,
  NewDatabaseLearningMaterial,
  NewDatabaseLecturerStudentAssignment,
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

  return { users, assignments, learningMaterials, caseStudies };
}
