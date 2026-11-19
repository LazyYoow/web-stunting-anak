import type { DatabaseUuid } from "@/types/identity";

export const userRoles = ["admin", "dosen", "mahasiswa"] as const;

export type UserRole = (typeof userRoles)[number];

export type UserIdentity = {
  id: DatabaseUuid;
  legacyId?: string;
  email: string;
  name: string;
  role: UserRole;
};

export type DemoUser = UserIdentity & {
  initials: string;
  roleLabel: string;
};

export function isUserRole(value: unknown): value is UserRole {
  return userRoles.some((role) => role === value);
}
