import type { UserRole } from "@/types/user";

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  department: string;
  city: string;
  experienceYears: number; 
  rating: number;
  reviews: number;
  fee: number;
  image: string;
  verified: boolean;
  nextAvailable: string;
  tags: string[];
  bio?: string;
};

export function getDashboardHref(role: UserRole | string | undefined) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "operator":
      return "/dashboard/operator";
    case "patient":
    default:
      return "/dashboard/patient";
  }
}

export function getRoleLabel(role: UserRole | string | undefined) {
  switch (role) {
    case "admin":
      return "Admin";
    case "operator":
      return "Operator";
    case "patient":
    default:
      return "Patient";
  }
}
