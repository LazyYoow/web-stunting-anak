import { Suspense } from "react";
import { ScreeningOverview } from "@/components/screening/screening-overview";
import { Card } from "@/components/ui/card";
import { requireUserRole } from "@/lib/auth/current-user";

type StuntingScreeningPageProps = {
  searchParams: Promise<{
    created?: string | string[];
    deleted?: string | string[];
  }>;
};

function ScreeningOverviewLoading() {
  return (
    <Card
      aria-live="polite"
      className="flex min-h-40 items-center justify-center text-sm text-muted-foreground"
    >
      Memuat daftar pemeriksaan...
    </Card>
  );
}

export default function StuntingScreeningPage({
  searchParams,
}: StuntingScreeningPageProps) {
  return (
    <Suspense fallback={<ScreeningOverviewLoading />}>
      <ScreeningOverviewRoute searchParams={searchParams} />
    </Suspense>
  );
}

async function ScreeningOverviewRoute({
  searchParams,
}: StuntingScreeningPageProps) {
  await requireUserRole("admin", "mahasiswa");
  const params = await searchParams;
  const createdScreeningId =
    typeof params.created === "string" ? params.created : undefined;
  const deletedScreeningId =
    typeof params.deleted === "string" ? params.deleted : undefined;
  return (
    <ScreeningOverview
      createdScreeningId={createdScreeningId}
      deletedScreeningId={deletedScreeningId}
    />
  );
}
