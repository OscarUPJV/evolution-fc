export type UserRole = "admin" | "user";

export type SessionUser = {
  id: string;
  email: string;
  role: UserRole;
};

export type PublicUser = {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
};
