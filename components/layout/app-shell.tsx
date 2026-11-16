"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sidebar } from "@/components/layout/sidebar";
import { TopHeader } from "@/components/layout/top-header";
import { defaultUserRole, mockUsersByRole } from "@/lib/mock-data/users";
import type { UserRole } from "@/types/user";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(defaultUserRole);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  const user = mockUsersByRole[role];
  const users = Object.values(mockUsersByRole);

  function selectRole(nextRole: UserRole) {
    setRole(nextRole);
    setIsMobileNavOpen(false);
    router.push("/dashboard");
  }

  if (isLoggedOut) {
    return (
      <main className="flex min-h-screen items-center justify-center px-page py-10">
        <Card className="w-full max-w-md text-center">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Sesi demo berakhir
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tidak ada akun yang diproses. Mulai kembali untuk melanjutkan
            simulasi frontend.
          </p>
          <Button className="mt-6" onClick={() => setIsLoggedOut(false)}>
            Mulai sesi demo lagi
          </Button>
        </Card>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        onNavigate={() => setIsMobileNavOpen(false)}
        onToggleCollapsed={() =>
          setIsSidebarCollapsed((collapsed) => !collapsed)
        }
        pathname={pathname}
        user={user}
      />
      {isMobileNavOpen ? (
        <button
          aria-label="Tutup menu navigasi"
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={() => setIsMobileNavOpen(false)}
          type="button"
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          onLogout={() => setIsLoggedOut(true)}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          onSelectRole={selectRole}
          users={users}
          user={user}
        />
        <main
          className="min-w-0 flex-1 px-page py-6 sm:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
