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

export type CaseStudyFormValues = Omit<CaseStudy, "id" | "slug">;

export type SavedCaseAnalysis = {
  answers: Record<string, string>;
  reflection: string;
  studentName: string;
  savedAt: string;
};

type CaseStudiesContextValue = {
  analyses: Record<string, SavedCaseAnalysis>;
  caseStudies: CaseStudy[];
  addCaseStudy: (values: CaseStudyFormValues) => CaseStudy;
  updateCaseStudy: (id: string, values: CaseStudyFormValues) => void;
  deleteCaseStudy: (id: string) => void;
  saveAnalysis: (
    id: string,
    answers: Record<string, string>,
    reflection: string,
    studentName: string,
  ) => void;
};

const CaseStudiesContext = createContext<CaseStudiesContextValue | null>(null);

export function CaseStudiesProvider({ children }: { children: ReactNode }) {
  const [caseStudies, setCaseStudies] = useState(initialCaseStudies);
  const [analyses, setAnalyses] = useState<
    Record<string, SavedCaseAnalysis>
  >({});

  const value = useMemo<CaseStudiesContextValue>(
    () => ({
      analyses,
      caseStudies,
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
          const next = { ...current };
          delete next[id];
          return next;
        });
      },
      saveAnalysis(id, answers, reflection, studentName) {
        setAnalyses((current) => ({
          ...current,
          [id]: {
            answers,
            reflection,
            studentName,
            savedAt: new Date().toISOString(),
          },
        }));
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
