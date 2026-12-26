export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected"
  | "expired";

export type AppointmentPaymentStatus =
  | "unpaid"
  | "paid"
  | "refunded"
  | "failed";

export interface Appointment {
  _id: string;
  patientId: string;
  doctorId: string;
  slotId: string;
  appointmentDate: string;
  consultationFee: number;
  status: AppointmentStatus;
  paymentStatus: AppointmentPaymentStatus;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}