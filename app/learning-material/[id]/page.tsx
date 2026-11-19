import { MaterialDetail } from "@/components/learning/material-detail";
import { learningMaterials } from "@/lib/mock-data/materials";

export function generateStaticParams() {
  return learningMaterials.map(({ slug: id }) => ({ id }));
}

export default async function LearningMaterialDetailPage({
  params,
}: PageProps<"/learning-material/[id]">) {
  const { id } = await params;
  return <MaterialDetail slug={id} />;
}
