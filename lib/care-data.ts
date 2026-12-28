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

export type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatar: string;
};

export const featuredDoctors: Doctor[] = [
  {
    id: "dr-nadia-rahman",
    name: "Dr. Nadia Rahman",
    specialty: "Cardiologist",
    department: "Cardiology",
    city: "Dhaka",
    experienceYears: 12,
    rating: 4.9,
    reviews: 128,
    fee: 1200,
    image: "/images/doctors/hero-doctor.png",
    verified: true,
    nextAvailable: "Today, 4:30 PM",
    tags: ["Heart health", "Hypertension"],
    bio: "Board-certified cardiologist focused on preventive heart care and long-term wellness.",
  },
  {
    id: "dr-arif-hasan",
    name: "Dr. Arif Hasan",
    specialty: "Neurologist",
    department: "Neurology",
    city: "Chattogram",
    experienceYears: 10,
    rating: 4.8,
    reviews: 96,
    fee: 1500,
    image: "/images/doctors/hero-doctor.png",
    verified: true,
    nextAvailable: "Tomorrow, 10:00 AM",
    tags: ["Migraine", "Brain & nerves"],
    bio: "Neurology specialist helping patients manage migraines, sleep issues, and nerve conditions.",
  },
  {
    id: "dr-samira-khan",
    name: "Dr. Samira Khan",
    specialty: "Pediatrician",
    department: "Pediatrics",
    city: "Dhaka",
    experienceYears: 9,
    rating: 4.9,
    reviews: 142,
    fee: 900,
    image: "/images/doctors/hero-doctor.png",
    verified: true,
    nextAvailable: "Today, 6:00 PM",
    tags: ["Child care", "Vaccination"],
    bio: "Compassionate pediatric care for infants, children, and teens with a family-first approach.",
  },
  {
    id: "dr-imran-chowdhury",
    name: "Dr. Imran Chowdhury",
    specialty: "Dermatologist",
    department: "Dermatology",
    city: "Sylhet",
    experienceYears: 8,
    rating: 4.7,
    reviews: 74,
    fee: 1000,
    image: "/images/doctors/hero-doctor.png",
    verified: true,
    nextAvailable: "Wed, 11:15 AM",
    tags: ["Skin care", "Allergy"],
    bio: "Dermatologist treating skin, hair, and allergy concerns with evidence-based care plans.",
  },
  {
    id: "dr-farzana-akter",
    name: "Dr. Farzana Akter",
    specialty: "Psychiatrist",
    department: "Psychiatry",
    city: "Dhaka",
    experienceYears: 11,
    rating: 4.9,
    reviews: 110,
    fee: 1400,
    image: "/images/doctors/hero-doctor.png",
    verified: true,
    nextAvailable: "Tomorrow, 2:00 PM",
    tags: ["Mental wellness", "Counseling"],
    bio: "Psychiatrist supporting mental wellness through thoughtful, confidential, and personalized care.",
  },
  {
    id: "dr-reza-mahmud",
    name: "Dr. Reza Mahmud",
    specialty: "General Physician",
    department: "General Medicine",
    city: "Rajshahi",
    experienceYears: 14,
    rating: 4.8,
    reviews: 167,
    fee: 800,
    image: "/images/doctors/hero-doctor.png",
    verified: true,
    nextAvailable: "Today, 7:45 PM",
    tags: ["Primary care", "Checkups"],
    bio: "Trusted general physician for routine checkups, chronic care, and everyday health concerns.",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "t1",
    name: "Ayesha Rahman",
    role: "Patient, Dhaka",
    quote:
      "CareSync made it so easy to find a specialist and book an appointment. The whole experience felt calm and professional.",
    rating: 5,
    avatar: "AR",
  },
  {
    id: "t2",
    name: "Tanvir Hossain",
    role: "Patient, Chattogram",
    quote:
      "I loved how clear everything was — doctor profiles, fees, and availability. Booking took just a few minutes.",
    rating: 5,
    avatar: "TH",
  },
  {
    id: "t3",
    name: "Nusrat Jahan",
    role: "Patient, Sylhet",
    quote:
      "The platform feels trustworthy and simple. I finally found the right dermatologist without the usual hassle.",
    rating: 5,
    avatar: "NJ",
  },
];

export const trustMetrics = [
  { value: "10,000+", label: "Consultations completed" },
  { value: "500+", label: "Verified specialists" },
  { value: "98.4%", label: "Patient satisfaction" },
  { value: "24/7", label: "Support availability" },
] as const;

export const advisoryTeam = [
  {
    name: "Dr. Mahmudul Islam",
    role: "Chief Medical Advisor",
    specialty: "Cardiology & preventive care",
    initials: "MI",
  },
  {
    name: "Dr. Farhana Yasmin",
    role: "Clinical Quality Lead",
    specialty: "Pediatrics & family medicine",
    initials: "FY",
  },
  {
    name: "Dr. Rafiqul Alam",
    role: "Patient Safety Advisor",
    specialty: "General medicine & ethics",
    initials: "RA",
  },
] as const;

export const partnerCenters = [
  {
    name: "CareSync Central Clinic",
    city: "Dhaka",
    focus: "Cardiology · General Medicine · Diagnostics",
  },
  {
    name: "Harbour Medical Center",
    city: "Chattogram",
    focus: "Neurology · Orthopedics · Pediatrics",
  },
  {
    name: "Valley Care Partners",
    city: "Sylhet",
    focus: "Dermatology · Psychiatry · Family Care",
  },
  {
    name: "Rajshahi Health Hub",
    city: "Rajshahi",
    focus: "Primary Care · Orthopedics · Wellness",
  },
] as const;

export const clinicalStandards = [
  {
    title: "Verified credentials",
    description:
      "Every specialist profile is reviewed for medical registration, department alignment, and experience before listing.",
  },
  {
    title: "Evidence-based guidance",
    description:
      "Care information and clinical workflows are grounded in accepted medical practice and reviewed by our advisory team.",
  },
  {
    title: "Transparent pricing",
    description:
      "Consultation fees and available slots are shown upfront so patients can make informed choices before booking.",
  },
  {
    title: "Privacy & patient safety",
    description:
      "Personal and appointment data are protected with role-based access, secure sessions, and careful handling at every step.",
  },
] as const;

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
