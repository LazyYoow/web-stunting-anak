import { isUserRole, type DemoUser, type UserRole } from "@/types/user";

type MockCredential = {
  email: string;
  password: string;
  role: UserRole;
};

export const mockUsersByRole: Record<UserRole, DemoUser> = {
  admin: {
    email: "admin@example.com",
    initials: "AP",
    name: "Alya Pratama",
    role: "admin",
    roleLabel: "Admin",
  },
  dosen: {
    email: "dosen@example.com",
    initials: "SR",
    name: "Siti Rahmawati, M.Kes.",
    role: "dosen",
    roleLabel: "Dosen",
  },
  mahasiswa: {
    email: "mahasiswa@example.com",
    initials: "NP",
    name: "Nadia Putri",
    role: "mahasiswa",
    roleLabel: "Mahasiswa",
  },
};

const mockCredentials: MockCredential[] = [
  { email: "admin@example.com", password: "password123", role: "admin" },
  { email: "dosen@example.com", password: "password123", role: "dosen" },
  {
    email: "mahasiswa@example.com",
    password: "password123",
    role: "mahasiswa",
  },
];

export function authenticateDemoUser(
  email: string,
  password: string,
): DemoUser | null {
  const credentials = mockCredentials.find(
    (candidate) =>
      candidate.email === email.trim().toLowerCase() &&
      candidate.password === password,
  );

  return credentials ? mockUsersByRole[credentials.role] : null;
}

export function isDemoUser(value: unknown): value is DemoUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (!isUserRole(candidate.role)) {
    return false;
  }

  const expectedUser = mockUsersByRole[candidate.role];
  return (
    candidate.email === expectedUser.email &&
    candidate.initials === expectedUser.initials &&
    candidate.name === expectedUser.name &&
    candidate.roleLabel === expectedUser.roleLabel
  );
}
