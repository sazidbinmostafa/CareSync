import type { LucideIcon } from "lucide-react";
import {
  Brain,
  BrainCircuit,
  CalendarCheck,
  Clock3,
  Droplet,
  Eye,
  HeartHandshake,
  HeartPulse,
  Search,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";

export type Department = {
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  count: string;
};

export type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type Step = {
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
};

export const departments: Department[] = [
  {
    name: "Psychiatry",
    description: "Psychiatric Care",
    icon: Brain,
    color: "bg-brand-soft text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
    count: "Psychiatrists",
  },
  {
    name: "Cardiology",
    description: "Heart & cardiovascular care",
    icon: HeartPulse,
    color: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    count: "Heart specialists",
  },
  {
    name: "Neurology",
    description: "Brain & nervous system",
    icon: BrainCircuit,
    color: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    count: "Neurology experts",
  },
  {
    name: "Dermatology",
    description: "Skin, hair & allergy care",
    icon: Droplet,
    color: "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300",
    count: "Skin specialists",
  },
  {
    name: "Ophthalmology",
    description: "Eye & vision care",
    icon: Eye,
    color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    count: "Eye specialists",
  },
  {
    name: "General Medicine",
    description: "Everyday health & wellness",
    icon: Stethoscope,
    color: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    count: "General physicians",
  },
];

export const features: Feature[] = [
  {
    icon: ShieldCheck,
    title: "Verified Specialists",
    description: "Find trusted medical professionals.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Appointments",
    description: "Book consultations in a few clicks.",
  },
  {
    icon: Video,
    title: "Flexible Consultations",
    description: "Access convenient care options.",
  },
  {
    icon: HeartHandshake,
    title: "Patient First",
    description: "Healthcare centered around you.",
  },
];

export const steps: Step[] = [
  {
    number: "01",
    icon: Search,
    title: "Find Doctor",
    description:
      "Search verified specialists by specialty, city, department, and consultation fee.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Pick Slot",
    description:
      "Choose an available appointment time that fits your schedule in just a few clicks.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Instant Payment",
    description:
      "Confirm your booking with a secure, transparent payment flow and instant confirmation.",
  },
  {
    number: "04",
    icon: HeartPulse,
    title: "Get Consultation",
    description:
      "Attend your consultation and manage your care journey with confidence.",
  },
];

export const trustItems = [
  {
    icon: ShieldCheck,
    iconClassName: "bg-brand-soft text-brand",
    title: "Trusted Care",
    description: "Verified professionals",
  },
  {
    icon: Clock3,
    iconClassName: "bg-teal-soft text-teal-ink",
    title: "Easy Booking",
    description: "At your convenience",
  },
] as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};