import { Suspense } from "react";
import { ScreeningForm } from "@/components/screening/screening-form";
import { requireUserRole } from "@/lib/auth/current-user";

async function NewScreeningRoute() {
  await requireUserRole("admin", "mahasiswa");
  return <ScreeningForm />;
}

export default function NewScreeningPage() {
  return (
    <Suspense fallback={null}>
      <NewScreeningRoute />
    </Suspense>
  );
}
