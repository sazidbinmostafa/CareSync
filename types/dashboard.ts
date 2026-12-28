export type AppointmentStatus = "pending" | "confirmed" | "completed" | "rejected";

export type SlotStatus = "available" | "booked" | "blocked";

export type ConsultationType = "In-person" | "Online";

export interface DoctorProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  specialization: string;
  department: string;
  qualifications: string;
  experienceYears: number;
  consultationFee: number;
  bio: string;
  practiceLocation: string;
  city: string;
  verified: boolean;
  rating: number;
  reviews: number;
}

export interface ProfileUpdateInput {
  name: string;
  phone: string;
  image: string;
  specialization: string;
  department: string;
  qualifications: string;
  experienceYears: number;
  consultationFee: number;
  bio: string;
  practiceLocation: string;
  city: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge: number;
  date: string; // YYYY-MM-DD (local)
  startTime: string; // HH:mm (24h)
  endTime: string; // HH:mm (24h)
  fee: number;
  status: AppointmentStatus;
  consultationType: ConsultationType;
  reason: string;
  notes?: string;
  rejectionReason?: string;
  bookedDayOffset: number; // relative day the booking was created (for relative labels)
}

export interface ScheduleSlot {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: SlotStatus;
  appointmentId?: string;
}

export interface SlotInput {
  date: string;
  startTime: string;
  endTime: string;
  kind?: "available" | "blocked";
}

export interface DashboardActivity {
  id: string;
  type: "booking" | "status" | "schedule" | "profile";
  title: string;
  description: string;
  dayOffset: number;
  timeLabel: string;
  status?: AppointmentStatus;
}

export interface RevenueDatum {
  label: string;
  revenue: number;
  count: number;
  fullLabel: string;
}

export interface StatusSlice {
  status: AppointmentStatus;
  label: string;
  count: number;
  color: string;
  percentage: number;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}
