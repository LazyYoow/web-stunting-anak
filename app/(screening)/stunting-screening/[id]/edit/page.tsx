import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import { ScreeningForm } from "@/components/screening/screening-form";
import { Card } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/auth/current-user";

function ScreeningEditRouteLoading() {
  return (
    <Card className="flex min-h-56 items-center justify-center gap-3 text-sm text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      Memuat form pemeriksaan...
    </Card>
  );
}

async function ScreeningEditRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireCurrentUser();
  const { id } = await params;
  return <ScreeningForm screeningId={id} />;
}

export default function ScreeningEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ScreeningEditRouteLoading />}>
      <ScreeningEditRoute params={params} />
    </Suspense>
  );
}
