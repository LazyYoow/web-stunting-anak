export type UserRole = "admin" | "dosen" | "mahasiswa";

export type DemoUser = {
  initials: string;
  name: string;
  role: UserRole;
  roleLabel: string;
};
