import {
  ArrowRight,
  ArrowUpRight,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

export const footerLinkGroups = [
  {
    title: "Explore CareSync",
    links: [
      { label: "Find Specialists", href: "/doctors" },
      { label: "Departments", href: "/departments" },
      { label: "AI Health Assistant", href: "/assistant" },
      { label: "About CareSync", href: "/about" },
    ],
  },
  {
    title: "For Patients",
    links: [
      { label: "Create an Account", href: "/register" },
      { label: "Patient Login", href: "/login" },
      { label: "Book an Appointment", href: "/doctors" },
    ],
  },
  {
    title: "Support & Information",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Sign In", href: "/login" },
      { label: "Get Started", href: "/register" },
    ],
  },
] as const;

export const footerHighlights = [
  {
    icon: ShieldCheck,
    text: "A platform focused on trusted healthcare connections.",
  },
  {
    icon: Stethoscope,
    text: "Discover specialists across medical departments.",
  },
  {
    icon: MapPin,
    text: "Connecting patients with healthcare professionals.",
  },
] as const;

export const footerBottomLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export { ArrowRight, ArrowUpRight, HeartPulse };