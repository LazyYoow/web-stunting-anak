import type {
  ScreeningRecord,
  ScreeningReviewStatus,
} from "@/types/screening";
import { lecturerStudentScope } from "@/lib/mock-data/screening-access";
import type { DemoUser } from "@/types/user";

export function isScreeningReviewStatus(
  value: string,
): value is ScreeningReviewStatus {
  return (
    value === "pending" ||
    value === "reviewed" ||
    value === "revision_requested"
  );
}

export type AgeAtExamination = {
  years: number;
  months: number;
};

export const screeningReviewStatusLabels: Record<
  ScreeningReviewStatus,
  string
> = {
  pending: "Menunggu Tinjauan",
  reviewed: "Ditinjau",
  revision_requested: "Perlu Revisi",
};

export function getScreeningStatusTone(
  status: ScreeningReviewStatus,
): "success" | "secondary" | "neutral" {
  if (status === "reviewed") return "success";
  if (status === "pending") return "secondary";
  return "neutral";
}

export function canViewScreening(
  screening: ScreeningRecord,
  user: DemoUser | null,
) {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "mahasiswa") return screening.studentId === user.email;

  return lecturerStudentScope[user.email]?.includes(screening.studentId) ?? false;
}

function parseLocalDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

export function getAgeAtExamination(
  birthDate: string,
  examinationDate: string,
): AgeAtExamination {
  const birth = parseLocalDate(birthDate);
  const examination = parseLocalDate(examinationDate);
  let years = examination.getFullYear() - birth.getFullYear();
  let months = examination.getMonth() - birth.getMonth();

  if (examination.getDate() < birth.getDate()) {
    months -= 1;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months };
}

export function formatAgeAtExamination(
  birthDate: string,
  examinationDate: string,
) {
  const { years, months } = getAgeAtExamination(birthDate, examinationDate);

  if (years > 0) {
    return months > 0
      ? `${years} tahun ${months} bulan`
      : `${years} tahun`;
  }

  return `${months} bulan`;
}
