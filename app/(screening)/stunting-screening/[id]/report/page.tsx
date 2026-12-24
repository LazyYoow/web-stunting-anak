import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import { ScreeningReport } from "@/components/screening/screening-report";
import { Card } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/auth/current-user";

function ReportRouteLoading() {
  return (
    <Card className="flex min-h-56 items-center justify-center gap-3 text-sm text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      Memuat laporan...
    </Card>
  );
}

async function ReportRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireCurrentUser();
  const { id } = await params;
  return <ScreeningReport screeningId={id} />;
}

export default function ScreeningReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ReportRouteLoading />}>
      <ReportRoute params={params} />
    </Suspense>
  );
}
