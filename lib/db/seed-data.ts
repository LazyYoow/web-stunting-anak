import { createHash } from "node:crypto";
import { hashPassword } from "@/lib/auth/password";
import { getLecturerStudentAssignmentMappings } from "@/lib/migrations/identity-mapping";
import { mockUsersByRole } from "@/lib/mock-data/users";
import type {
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

  return { users, assignments };
}
