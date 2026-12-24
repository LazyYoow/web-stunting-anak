import { CaseStudyDetail } from "@/components/case-studies/case-study-detail";
import { requireCurrentUser } from "@/lib/auth/current-user";
import {
  getCaseStudySource,
  getPublishedCaseStudyBySlug,
} from "@/lib/services/case-study-catalog";
import { caseStudies } from "@/lib/mock-data/case-studies";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return caseStudies.map(({ slug: id }) => ({ id }));
}

export default async function CaseStudyDetailPage({
  params,
}: PageProps<"/case-studies/[id]">) {
  await requireCurrentUser();
  const { id } = await params;
  const source = getCaseStudySource();
  if (source === "mock") {
    return <CaseStudyDetail slug={id} source={source} />;
  }

  const study = await getPublishedCaseStudyBySlug(id);
  if (!study && !id.startsWith("kasus-")) {
    notFound();
  }

  return <CaseStudyDetail serverStudy={study} slug={id} source={source} />;
}
