import { Suspense } from "react";
import { ScreeningOverview } from "@/components/screening/screening-overview";
import { requireUserRole } from "@/lib/auth/current-user";

async function ScreeningMonitoringRoute() {
  await requireUserRole("dosen");
  return <ScreeningOverview mode="monitoring" />;
}

export default function ScreeningMonitoringPage() {
  return (
    <Suspense fallback={null}>
      <ScreeningMonitoringRoute />
    </Suspense>
  );
}
