import type { DemoUser, UserRole } from "@/types/user";

export const defaultUserRole: UserRole = "admin";

export const mockUsersByRole: Record<UserRole, DemoUser> = {
  admin: {
    initials: "AP",
    name: "Alya Pratama",
    role: "admin",
    roleLabel: "Admin",
  },
  dosen: {
    initials: "SR",
    name: "Siti Rahmawati, M.Kes.",
    role: "dosen",
    roleLabel: "Dosen",
  },
  mahasiswa: {
    initials: "NP",
    name: "Nadia Putri",
    role: "mahasiswa",
    roleLabel: "Mahasiswa",
  },
};
