import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

export type UserRole = "patient" | "operator";

export type RegisterFormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type PasswordRule = {
  label: string;
  test: (value: string) => boolean;
};

export const passwordRules: PasswordRule[] = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "One number", test: (value) => /\d/.test(value) },
];

export const strengthLabels = [
  "Very weak",
  "Weak",
  "Fair",
  "Good",
  "Strong",
] as const;

export type RoleOption = {
  value: UserRole;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const roleOptions: RoleOption[] = [
  {
    value: "patient",
    title: "Patient",
    description: "Find doctors and book appointments.",
    icon: UserRound,
  },
  {
    value: "operator",
    title: "Professional",
    description: "Manage your profile and schedule.",
    icon: Stethoscope,
  },
];

export const brandHighlights: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: ShieldCheck,
    title: "Trusted Specialists",
    description: "Connect with verified medical professionals.",
  },
  {
    icon: Activity,
    title: "Simplified Healthcare",
    description: "Manage appointments without the hassle.",
  },
  {
    icon: UserRound,
    title: "Personalized Experience",
    description: "Healthcare that fits your needs.",
  },
];