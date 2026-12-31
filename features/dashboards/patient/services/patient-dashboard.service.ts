
import type {
  AppointmentStatus,
  PatientAppointment,
} from "../types/patient-dashboard.types";

export function getPatientInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "PA"
  );
}

export function getAppointmentCounts(appointments: PatientAppointment[], todayKey: string,) {
  return {
    total: appointments.length,
    
    upcoming: appointments.filter(
      (appointment) =>
        (appointment.status === "confirmed" ||
          appointment.status === "pending") &&
        appointment.appointmentDate >= todayKey,
    ).length,
    completed: appointments.filter(
      (appointment) => appointment.status === "completed",
    ).length,
    cancelled: appointments.filter(
      (appointment) => appointment.status === "cancelled",
    ).length,
  };
}

export function getTodayKey(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function canCancelAppointment(
  appointment: PatientAppointment,
): boolean {
  const isActive =
    appointment.status === "confirmed" ||
    appointment.status === "pending";

  return (
    isActive &&
    appointment.paymentStatus !== "paid" &&
    appointment.appointmentDate >= getTodayKey()
  );
}

export function getAppointmentStatusLabel(status: AppointmentStatus) {
  const labels: Record<AppointmentStatus, string> = {
    confirmed: "Confirmed",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
    rejected: "Rejected",
  };

  return labels[status];
}

export function formatPatientDate(date: string): string {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export function formatPatientCurrency(amount: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}
