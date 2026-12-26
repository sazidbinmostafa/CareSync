export type UserRole = "patient" | "operator" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string;
}