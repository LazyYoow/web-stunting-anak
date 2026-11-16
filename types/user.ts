export const userRoles = ["admin", "dosen", "mahasiswa"] as const;

export type UserRole = (typeof userRoles)[number];

export type DemoUser = {
  email: string;
  initials: string;
  name: string;
  role: UserRole;
  roleLabel: string;
};

export function isUserRole(value: unknown): value is UserRole {
  return userRoles.some((role) => role === value);
}
