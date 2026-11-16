import { CaseStudyDetail } from "@/components/case-studies/case-study-detail";
import { caseStudies } from "@/lib/mock-data/case-studies";

export function generateStaticParams() {
  return caseStudies.map(({ id }) => ({ id }));
}

export default async function CaseStudyDetailPage({
  params,
}: PageProps<"/case-studies/[id]">) {
  const { id } = await params;
  return <CaseStudyDetail id={id} />;
}
