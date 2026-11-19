export type ChildGender = "male" | "female";

export type MeasurementMethod = "lying" | "standing";

export type ScreeningReviewStatus =
  | "pending"
  | "reviewed"
  | "revision_requested";

export interface ChildProfile {
  id: string;
  code: string;
  name: string;
  birthDate: string;
  gender: ChildGender;
}

export type NewChildProfile = Omit<ChildProfile, "id">;

export interface ScreeningRecord {
  id: string;
  childId: string;
  studentId: string;
  studentName: string;
  examinationDate: string;
  weight: number; // kg
  height: number; // cm
  measurementMethod: MeasurementMethod;
  breastfeedingHistory: string;
  dietaryPattern: string;
  diseaseHistory: string;
  sanitationCondition: string;
  socioeconomicCondition: string;
  observationNotes: string;
  reviewStatus: ScreeningReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ScreeningReview {
  id: string;
  screeningId: string;
  lecturerId: string;
  lecturerName: string;
  feedback: string;
  riskFactorFeedback: string;
  recommendation: string;
  followUpQuestions: string;
  status: ScreeningReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export type NewScreeningReview = Omit<
  ScreeningReview,
  "id" | "lecturerId" | "lecturerName" | "createdAt" | "updatedAt"
>;

export type NewScreeningRecord = Omit<
  ScreeningRecord,
  "id" | "createdAt" | "updatedAt"
>;

export type ScreeningRecordUpdate = Partial<NewScreeningRecord>;
