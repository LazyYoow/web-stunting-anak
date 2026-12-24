import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import { ScreeningDetail } from "@/components/screening/screening-detail";
import { Card } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/auth/current-user";

function ScreeningRouteLoading() {
  return (
    <Card className="flex min-h-56 items-center justify-center gap-3 text-sm text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      Memuat detail pemeriksaan...
    </Card>
  );
}

async function ScreeningDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireCurrentUser();
  const { id } = await params;
  return <ScreeningDetail screeningId={id} />;
}

export default function ScreeningDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ScreeningRouteLoading />}>
      <ScreeningDetailRoute params={params} />
    </Suspense>
  );
}
