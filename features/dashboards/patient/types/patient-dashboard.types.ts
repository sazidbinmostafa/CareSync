
export type AppointmentStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "paid"
  | "pending"
  | "failed"
  | "refunded";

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
}

export interface PatientPayment {
  id: string;
  appointmentId: string;
  doctorName: string;
  specialty: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  transactionId: string;
  status: PaymentStatus;
  invoiceUrl?: string;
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
