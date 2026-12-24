import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@/lib/db/schema";
import { lecturerStudentAssignments, users } from "@/lib/db/schema";
import {
  buildInitialSeedData,
  DEFAULT_SEED_PASSWORD,
} from "@/lib/db/seed-data";

dotenv.config({ path: [".env.development.local", ".env"] });

async function runSeed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL belum diatur. Pastikan file .env sudah dikonfigurasi.",
    );
  }

  const seedPassword =
    process.env.SEED_DEFAULT_PASSWORD?.trim() || DEFAULT_SEED_PASSWORD;
  const seedData = await buildInitialSeedData(seedPassword);

  const pool = mysql.createPool(databaseUrl);
  const database = drizzle({ client: pool, mode: "default", schema });

  try {
    for (const account of seedData.users) {
      await database
        .insert(users)
        .values(account)
        .onDuplicateKeyUpdate({
          set: {
            name: account.name,
            email: account.email,
            passwordHash: account.passwordHash,
            role: account.role,
          },
        });
    }

    for (const assignment of seedData.assignments) {
      await database
        .insert(lecturerStudentAssignments)
        .values(assignment)
        .onDuplicateKeyUpdate({
          set: {
            lecturerId: assignment.lecturerId,
            studentId: assignment.studentId,
          },
        });
    }

    console.log("Database seed StuntEdu berhasil dijalankan:");
    for (const account of seedData.users) {
      console.log(`- [${account.role}] ${account.email} (id: ${account.id})`);
    }
    console.log(
      `- Relasi dosen-mahasiswa tersinkronisasi: ${seedData.assignments.length} data`,
    );
  } finally {
    await pool.end();
  }
}

runSeed().catch((error: unknown) => {
  console.error("Gagal menjalankan database seeder:", error);
  process.exitCode = 1;
});
