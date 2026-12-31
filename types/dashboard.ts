export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "rejected"
  | "cancelled"
  | "expired";

export type SlotStatus =
  | "available"
  | "held"
  | "booked"
  | "blocked";

export type ConsultationType = "In-person" | "Online";

export interface DoctorProfile {
  id: string;
  departmentId: string;
  registrationNumber: string;
  name: string;
  email?: string;
  phone?: string;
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
  verificationStatus?: string;
  rating: number;
  reviews: number;
}

export interface ProfileUpdateInput {
  name: string;
  image: string;
  phone?: string,
  specialization: string;
  departmentId: string;
  department: string;
  registrationNumber: string;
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
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  status: AppointmentStatus;
  consultationType: ConsultationType;
  reason: string;
  paymentStatus?: string;

  // Optional backend fields
  notes?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ScheduleSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
  appointmentId?: string;
  consultationFee?: number;
  consultationMode?: string;
}

export interface SlotInput {
  date: string;
  startTime: string;
  endTime: string;
  consultationFee?: number;
  consultationMode?: string;
  kind?: "available" | "blocked";
}

export interface DashboardActivity {
  id: string;
  type: "booking" | "status" | "schedule" | "profile";
  title: string;
  description: string;
  createdAt: string;
  timeLabel: string,
  dayOffset: number,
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