"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  caseStudies as initialCaseStudies,
  type CaseStudy,
} from "@/lib/mock-data/case-studies";
import { resolveCaseStudySlug } from "@/lib/migrations/identity-mapping";
import { databaseUuid } from "@/types/identity";
import type { StudentCaseAnalysis } from "@/types/student-case-analysis";
import type { DemoUser } from "@/types/user";

export type CaseStudyFormValues = Omit<CaseStudy, "id" | "slug">;

function getAnalysisKey(caseStudyLegacyId: string, studentId: string) {
  return JSON.stringify([caseStudyLegacyId, studentId]);
}

type CaseStudiesContextValue = {
  analyses: Record<string, StudentCaseAnalysis>;
  caseStudies: CaseStudy[];
  addCaseStudy: (values: CaseStudyFormValues) => CaseStudy;
  updateCaseStudy: (id: string, values: CaseStudyFormValues) => void;
  deleteCaseStudy: (id: string) => void;
  getAnalysis: (
    caseStudyLegacyId: string,
    studentId: string,
  ) => StudentCaseAnalysis | undefined;
  saveAnalysis: (
    study: Pick<CaseStudy, "id" | "slug">,
    student: DemoUser,
    answers: Record<string, string>,
    reflection: string,
  ) => void;
};

const CaseStudiesContext = createContext<CaseStudiesContextValue | null>(null);

export function CaseStudiesProvider({ children }: { children: ReactNode }) {
  const [caseStudies, setCaseStudies] = useState(initialCaseStudies);
  const [analyses, setAnalyses] = useState<
    Record<string, StudentCaseAnalysis>
  >({});

  const value = useMemo<CaseStudiesContextValue>(
    () => ({
      analyses,
      caseStudies,
      getAnalysis(caseStudyLegacyId, studentId) {
        return analyses[getAnalysisKey(caseStudyLegacyId, studentId)];
      },
      addCaseStudy(values) {
        const id = `kasus-${crypto.randomUUID()}`;
        const newCaseStudy = { ...values, id, slug: id };
        setCaseStudies((current) => [newCaseStudy, ...current]);
        return newCaseStudy;
      },
      updateCaseStudy(id, values) {
        setCaseStudies((current) =>
          current.map((study) =>
            study.id === id ? { ...study, ...values } : study,
          ),
        );
      },
      deleteCaseStudy(id) {
        setCaseStudies((current) => current.filter((study) => study.id !== id));
        setAnalyses((current) => {
          return Object.fromEntries(
            Object.entries(current).filter(
              ([, analysis]) => analysis.caseStudyLegacyId !== id,
            ),
          );
        });
      },
      saveAnalysis(study, student, answers, reflection) {
        if (student.role !== "mahasiswa") {
          throw new Error("Hanya mahasiswa yang dapat menyimpan analisis kasus.");
        }

        const key = getAnalysisKey(study.id, student.id);
        const caseStudyResolution = resolveCaseStudySlug(study.slug);
        const savedAt = new Date().toISOString();
        setAnalyses((current) => {
          const existing = current[key];
          const analysis: StudentCaseAnalysis = {
            id: existing?.id ?? databaseUuid(crypto.randomUUID()),
            caseStudyId:
              caseStudyResolution.status === "mapped"
                ? caseStudyResolution.databaseId
                : null,
            caseStudyLegacyId: study.id,
            studentId: student.id,
            studentName: student.name,
            answers,
            reflection,
            status: "saved",
            createdAt: existing?.createdAt ?? savedAt,
            updatedAt: savedAt,
          };

          return { ...current, [key]: analysis };
        });
      },
    }),
    [analyses, caseStudies],
  );

  return (
    <CaseStudiesContext.Provider value={value}>
      {children}
    </CaseStudiesContext.Provider>
  );
}

export function useCaseStudies() {
  const context = useContext(CaseStudiesContext);
  if (!context) {
    throw new Error(
      "useCaseStudies harus digunakan di dalam CaseStudiesProvider.",
    );
  }

  return context;
}
