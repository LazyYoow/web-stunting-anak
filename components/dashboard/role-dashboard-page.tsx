import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import type { UserRole } from "@/types/user";

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  dosen: "Dosen",
  mahasiswa: "Mahasiswa",
};

export function RoleDashboardPage({ role }: { role: UserRole }) {
  return (
    <>
      <PageHeader
        description={`Selamat datang di area ${roleLabels[role]} StuntEdu.`}
        title={`Dashboard ${roleLabels[role]}`}
      />
      <Card className="mt-6 border-dashed py-10 text-center shadow-none">
        <p className="text-sm text-muted-foreground">
          Konten dashboard akan dikembangkan pada fase berikutnya.
        </p>
      </Card>
    </>
  );
}
