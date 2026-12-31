export type AppointmentStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled"
  | "rejected";

export type PaymentStatus =
  | "paid"
  | "pending"
  | "failed"
  | "refunded"
  | "initiated";

export interface PatientInfo {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  image?: string;
}

export interface PatientAppointment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorImage: string;
  specialty: string;
  appointmentDate: string;
  appointmentTime: string;
  consultationFee: number;
  consultationType: "online" | "in-person";
  status: AppointmentStatus;
  paymentStatus?: "unpaid" | "paid" | "failed" | "refunded" | string;
  reason?: string;
  rejectionReason?: string;
  cancellationReason?: string;
}

export interface PatientPayment {
  id: string;
  appointmentId: string;
  doctorName: string;
  specialty: string;
  amount: number;
  currency: string;
  paymentDate: string;
  paymentMethod: string;
  transactionId: string;
  status: PaymentStatus | string;
  invoiceAvailable: boolean;
  invoiceUrl?: string;
  paidAt?: string | null;
}

export interface SavedDoctor {
  id: string;
  name: string;
  image: string;
  specialty: string;
  experience: number;
  consultationFee: number;
  rating: number;
  location: string;
}

export interface PatientDashboardData {
  patient: PatientInfo;
  appointments: PatientAppointment[];
  payments: PatientPayment[];
  savedDoctors: SavedDoctor[];
}
