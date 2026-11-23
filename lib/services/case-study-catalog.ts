import "server-only";

import { connection } from "next/server";
import type { CaseStudyFilters } from "@/lib/repositories/contracts";
import type {
  CaseDifficulty,
  CaseStudy,
  CaseStudySource,
} from "@/types/case-study";
import { caseStudyPageSize } from "@/types/case-study";
import type { DatabaseCaseStudy } from "@/types/database";

export type CaseStudyCatalog = {
  categories: string[];
  difficulty: string;
  page: number;
  pageCount: number;
  pageSize: number;
  search: string;
  source: CaseStudySource;
  summary: {
    categories: number;
    totalCases: number;
  };
  total: number;
  items: CaseStudy[];
};

export function getCaseStudySource(): CaseStudySource {
  const configuredSource = process.env.CASE_STUDIES_SOURCE;
  if (!configuredSource || configuredSource === "database") {
    return "database";
  }
  if (configuredSource === "mock") {
    return "mock";
  }

  throw new Error("CASE_STUDIES_SOURCE harus bernilai 'database' atau 'mock'.");
}

export async function getPublishedCaseStudyCatalog(input: {
  page: number;
  search: string;
  category: string;
  difficulty: string;
}): Promise<CaseStudyCatalog> {
  await connection();
  const { createServices } = await import("@/lib/services/create-services");
  const service = createServices().caseStudies;
  const requestedPage = normalizePage(input.page);
  const search = input.search.trim().slice(0, 200);
  const category = input.category.trim().slice(0, 120);
  const difficulty = input.difficulty.trim();
  const filters: CaseStudyFilters = {};

  if (search) {
    filters.search = search;
  }
  if (category) {
    filters.category = category;
  }
  if (difficulty) {
    if (!isCaseDifficulty(difficulty)) {
      throw new Error("Tingkat kesulitan studi kasus tidak valid.");
    }
    filters.difficulty = difficulty;
  }

  const [categories, summaryResult, firstResult] = await Promise.all([
    service.listPublishedCategories(),
    service.listPublishedCatalog({}, { limit: 1, offset: 0 }),
    service.listPublishedCatalog(filters, {
      limit: caseStudyPageSize,
      offset: (requestedPage - 1) * caseStudyPageSize,
    }),
  ]);
  const pageCount = Math.max(
    1,
    Math.ceil(firstResult.total / caseStudyPageSize),
  );
  const page = Math.min(requestedPage, pageCount);
  const result =
    page === requestedPage
      ? firstResult
      : await service.listPublishedCatalog(filters, {
          limit: caseStudyPageSize,
          offset: (page - 1) * caseStudyPageSize,
        });

  return {
    categories,
    difficulty,
    page,
    pageCount,
    pageSize: caseStudyPageSize,
    search,
    source: "database",
    summary: {
      categories: categories.length,
      totalCases: summaryResult.total,
    },
    total: result.total,
    items: result.items.map(toCaseStudy),
  };
}

export async function getPublishedCaseStudyBySlug(
  slug: string,
): Promise<CaseStudy | undefined> {
  await connection();
  const { createServices } = await import("@/lib/services/create-services");
  const caseStudy = await createServices().caseStudies.findPublishedBySlug(slug);
  return caseStudy ? toCaseStudy(caseStudy) : undefined;
}

function normalizePage(page: number) {
  if (!Number.isSafeInteger(page) || page < 1) {
    return 1;
  }

  return Math.min(page, 10_000);
}

function isCaseDifficulty(value: string): value is CaseDifficulty {
  return value === "Pemula" || value === "Menengah" || value === "Lanjutan";
}

function toCaseStudy(caseStudy: DatabaseCaseStudy): CaseStudy {
  return {
    id: caseStudy.id,
    title: caseStudy.title,
    slug: caseStudy.slug,
    description: caseStudy.description,
    category: caseStudy.category,
    difficulty: caseStudy.difficulty,
    author: caseStudy.authorName ?? "",
    publishedAt: caseStudy.publishedAt,
    estimatedDuration: caseStudy.estimatedDuration,
    background: caseStudy.background,
    caseDescription: caseStudy.caseDescription,
    supportingData: caseStudy.supportingData,
    riskFactors: caseStudy.riskFactors,
    analysisQuestions: caseStudy.analysisQuestions,
    discussion: caseStudy.discussion,
    recommendations: caseStudy.recommendations,
    references: caseStudy.references,
  };
}
