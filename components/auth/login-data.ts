import type { LucideIcon } from "lucide-react";
import { Activity, ShieldCheck, Stethoscope } from "lucide-react";

export type LoginData = {
  email: string;
  password: string;
};

export const loginHighlights: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description: "Your healthcare information matters.",
  },
  {
    icon: Activity,
    title: "Stay Connected",
    description: "Keep track of your consultations.",
  },
  {
    icon: Stethoscope,
    title: "Better Healthcare",
    description: "Your care, organized in one place.",
  },
];
