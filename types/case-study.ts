export type CaseDifficulty = "Pemula" | "Menengah" | "Lanjutan";

export interface CaseStudy {
  /** Legacy frontend key; database records use a UUID `id` and this `slug`. */
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  difficulty: CaseDifficulty;
  /** Display snapshot only; author identity is represented by a database UUID when known. */
  author: string;
  publishedAt: string;
  estimatedDuration: number;
  background: string;
  caseDescription: string;
  supportingData: string[];
  riskFactors: string[];
  analysisQuestions: string[];
  discussion: string;
  recommendations: string[];
  references: string[];
}

export type {
  DatabaseCaseStudy,
  NewDatabaseCaseStudy,
} from "@/types/database";
