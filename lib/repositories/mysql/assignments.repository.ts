import "server-only";

import { and, eq } from "drizzle-orm";
import { lecturerStudentAssignments } from "@/lib/db/schema";
import type { DatabaseUuid } from "@/types/identity";
import type { LecturerStudentAssignmentRepository } from "../contracts";
import { executeQuery, type MySqlDatabase } from "./shared";

export class MySqlLecturerStudentAssignmentRepository
  implements LecturerStudentAssignmentRepository
{
  constructor(private readonly database: MySqlDatabase) {}

  async findStudentIdsByLecturer(
    lecturerId: DatabaseUuid,
  ): Promise<DatabaseUuid[]> {
    const rows = await executeQuery(
      this.database
        .select({ studentId: lecturerStudentAssignments.studentId })
        .from(lecturerStudentAssignments)
        .where(eq(lecturerStudentAssignments.lecturerId, lecturerId)),
    );
    return rows.map(({ studentId }) => studentId);
  }

  async exists(
    lecturerId: DatabaseUuid,
    studentId: DatabaseUuid,
  ): Promise<boolean> {
    const rows = await executeQuery(
      this.database
        .select({ id: lecturerStudentAssignments.id })
        .from(lecturerStudentAssignments)
        .where(
          and(
            eq(lecturerStudentAssignments.lecturerId, lecturerId),
            eq(lecturerStudentAssignments.studentId, studentId),
          ),
        )
        .limit(1),
    );
    return rows.length > 0;
  }
}
