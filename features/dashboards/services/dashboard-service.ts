import type {
  Appointment,
  AppointmentStatus,
  DoctorProfile,
  ProfileUpdateInput,
  RevenueDatum,
  ScheduleSlot,
  SlotInput,
  StatusSlice,
} from "@/types/dashboard";
import {
  addDaysToKey,
  formatDateLabel,
  formatMonthShort,
  formatTimeRange,
  isValidDateKey,
  isValidTimeValue,
  rangesOverlap,
  timeToMinutes,
  toDateKey,
} from "@/features/dashboards/utils/date-time";
import { isVerifiedPaidPayment, type PaymentDto } from "@/lib/payment-service";

/** Backend integration boundary: doctor dashboard actions use live CareSync APIs via DoctorDashboardProvider. */
export interface DashboardApiAdapter {
  updateProfile(input: ProfileUpdateInput): Promise<DoctorProfile>;
  updateAppointmentStatus(id: string, status: AppointmentStatus, reason?: string): Promise<Appointment>;
  createSlot(input: SlotInput): Promise<ScheduleSlot>;
  updateSlot(id: string, input: SlotInput): Promise<ScheduleSlot>;
  deleteSlot(id: string): Promise<void>;
}

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; color: string }
> = {
  pending: { label: "Pending", color: "#f59e0b" },
  confirmed: { label: "Confirmed", color: "#0875F9" },
  completed: { label: "Completed", color: "#08BFAF" },
  rejected: { label: "Rejected", color: "#f43f5e" },
  cancelled: { label: "Cancelled", color: "#64748b" },
  expired: { label: "Expired", color: "#94a3b8" },
};

export function isActiveStatus(status: AppointmentStatus): boolean {
  return status === "pending" || status === "confirmed";
}

export function canTransitionStatus(
  current: AppointmentStatus,
  next: AppointmentStatus,
): boolean {
  if (current === "pending") return next === "confirmed" || next === "rejected";
  if (current === "confirmed") return next === "completed";
  return false;
}

export function validateProfileInput(input: ProfileUpdateInput): Partial<Record<keyof ProfileUpdateInput, string>> {
  const errors: Partial<Record<keyof ProfileUpdateInput, string>> = {};
  if (!input.name.trim()) errors.name = "Full name is required.";
  if (!input.specialization.trim()) errors.specialization = "Specialization is required.";
  if (!input.qualifications.trim()) errors.qualifications = "Qualifications are required.";
  if (!input.practiceLocation.trim()) errors.practiceLocation = "Practice location is required.";
  if (!input.city.trim()) errors.city = "City is required.";
  if (!Number.isFinite(input.experienceYears) || input.experienceYears < 0 || input.experienceYears > 60) {
    errors.experienceYears = "Experience must be between 0 and 60 years.";
  }
  if (!Number.isFinite(input.consultationFee) || input.consultationFee <= 0) {
    errors.consultationFee = "Consultation fee must be greater than 0.";
  }
  const phone = input.phone?.trim() ?? "";

if (phone && phone.length < 7) {
  errors.phone = "Enter a valid phone number.";
}
  return errors;
}

export function validateSlotInput(
  input: SlotInput,
  existingSlots: ScheduleSlot[],
  appointments: Appointment[],
  excludeSlotId?: string,
): { valid: true } | { valid: false; error: string } {
  if (!isValidDateKey(input.date)) {
    return { valid: false, error: "Please choose a valid date." };
  }
  if (!isValidTimeValue(input.startTime) || !isValidTimeValue(input.endTime)) {
    return { valid: false, error: "Please enter valid start and end times." };
  }

  const startMin = timeToMinutes(input.startTime);
  const endMin = timeToMinutes(input.endTime);

  if (endMin <= startMin) {
    return { valid: false, error: "End time must be later than start time." };
  }
  if (endMin - startMin < 15) {
    return { valid: false, error: "Each slot must be at least 15 minutes long." };
  }

  const conflictingSlot = existingSlots.find(
    (slot) =>
      slot.id !== excludeSlotId &&
      slot.date === input.date &&
      rangesOverlap(input.startTime, input.endTime, slot.startTime, slot.endTime),
  );
  if (conflictingSlot) {
    return {
      valid: false,
      error: `Overlaps an existing ${conflictingSlot.status} slot (${formatTimeRange(conflictingSlot.startTime, conflictingSlot.endTime)}).`,
    };
  }

  if (
    input.consultationFee !== undefined &&
    (!Number.isFinite(input.consultationFee) || input.consultationFee < 0)
  ) {
    return { valid: false, error: "Consultation fee must be a non-negative number." };
  }

  const conflictingAppointment = appointments.find(
    (apt) =>
      apt.date === input.date &&
      apt.status !== "rejected" &&
      apt.status !== "cancelled" &&
      apt.status !== "expired" &&
      rangesOverlap(input.startTime, input.endTime, apt.startTime, apt.endTime),
  );
  if (conflictingAppointment) {
    return {
      valid: false,
      error: `Overlaps an existing appointment with ${conflictingAppointment.patientName} (${formatTimeRange(conflictingAppointment.startTime, conflictingAppointment.endTime)}).`,
    };
  }

  return { valid: true };
}

function isCountedAppointment(status: AppointmentStatus): boolean {
  return status !== "rejected" && status !== "cancelled" && status !== "expired";
}

function paymentLocalDateKey(payment: PaymentDto): string {
  const raw = payment.paidAt || payment.createdAt || "";
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return toDateKey(date);
}

export function getOverviewStats(
  appointments: Appointment[],
  todayKey: string,
  payments: PaymentDto[] = [],
) {
  const counted = appointments.filter((a) => isCountedAppointment(a.status));
  const todayAppointments = counted.filter((a) => a.date === todayKey);
  const pending = appointments.filter((a) => a.status === "pending");
  const completed = appointments.filter((a) => a.status === "completed");
  const paidPayments = payments.filter(isVerifiedPaidPayment);
  const totalEarnings = paidPayments.reduce(
    (sum, p) => sum + (Number.isFinite(p.amount) ? p.amount : 0),
    0,
  );
  const todayCompleted = todayAppointments.filter((a) => a.status === "completed").length;

  return {
    totalAppointments: counted.length,
    totalIncludingRejected: appointments.length,
    todayCount: todayAppointments.length,
    todayCompleted,
    pendingCount: pending.length,
    totalEarnings,
    paidCount: paidPayments.length,
    completedCount: completed.length,
  };
}

export function getUpcomingAppointments(
  appointments: Appointment[],
  todayKey: string,
  limit = 5,
): Appointment[] {
  return appointments
    .filter((a) => isActiveStatus(a.status) && a.date >= todayKey)
    .sort((a, b) =>
      a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date),
    )
    .slice(0, limit);
}

export function getStatusDistribution(appointments: Appointment[]): StatusSlice[] {
  const total = appointments.length || 1;
  const order: AppointmentStatus[] = [
  "completed",
  "confirmed",
  "pending",
  "rejected",
  "cancelled",
  "expired",
];
  return order.map((status) => {
    const count = appointments.filter((a) => a.status === status).length;
    return {
      status,
      label: STATUS_META[status].label,
      count,
      color: STATUS_META[status].color,
      percentage: Math.round((count / total) * 100),
    };
  });
}

export interface TrendsDatum {
  label: string;
  fullLabel: string;
  total: number;
  completed: number;
}

export function getMonthlyRevenue(
  payments: PaymentDto[],
  todayKey: string,
  months = 6,
): RevenueDatum[] {
  const [year, month] = todayKey.split("-").map(Number);
  const paid = payments.filter(isVerifiedPaidPayment);
  const dated = paid.map((p) => ({ payment: p, key: paymentLocalDateKey(p) }));
  const result: RevenueDatum[] = [];

  for (let i = months - 1; i >= 0; i -= 1) {
    const bucketDate = new Date(year, month - 1 - i, 1);
    const y = bucketDate.getFullYear();
    const m = String(bucketDate.getMonth() + 1).padStart(2, "0");
    const monthPrefix = `${y}-${m}`;
    const inMonth = dated.filter(
      (entry) => entry.key && entry.key.startsWith(monthPrefix),
    );
    const label = formatMonthShort(`${monthPrefix}-01`);
    result.push({
      label: months > 8 && i % 2 !== 0 && i !== months - 1 ? "" : label,
      revenue: inMonth.reduce((sum, entry) => sum + (Number(entry.payment.amount) || 0), 0),
      count: inMonth.length,
      fullLabel: new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(bucketDate),
    });
  }

  return result;
}

export function getWeeklyRevenue(payments: PaymentDto[], todayKey: string): RevenueDatum[] {
  const paid = payments.filter(isVerifiedPaidPayment);
  const dated = paid.map((p) => ({ payment: p, key: paymentLocalDateKey(p) }));
  return Array.from({ length: 7 }, (_, i) => {
    const key = addDaysToKey(todayKey, i - 6);
    const inDay = dated.filter((entry) => entry.key === key);
    return {
      label: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
        new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10))),
      ),
      revenue: inDay.reduce((sum, entry) => sum + (Number(entry.payment.amount) || 0), 0),
      count: inDay.length,
      fullLabel: formatDateLabel(key, "weekday"),
    };
  });
}

export function getMonthlyTrends(
  appointments: Appointment[],
  todayKey: string,
  months = 6,
): TrendsDatum[] {
  const [year, month] = todayKey.split("-").map(Number);
  return Array.from({ length: months }, (_, index) => {
    const i = months - 1 - index;
    const bucketDate = new Date(year, month - 1 - i, 1);
    const y = bucketDate.getFullYear();
    const m = String(bucketDate.getMonth() + 1).padStart(2, "0");
    const prefix = `${y}-${m}`;
    const inMonth = appointments.filter((a) => a.date.startsWith(prefix) && a.status !== "rejected");
    return {
      label: formatMonthShort(`${prefix}-01`),
      fullLabel: new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(bucketDate),
      total: inMonth.length,
      completed: inMonth.filter((a) => a.status === "completed").length,
    };
  });
}

export function getWeeklyTrends(appointments: Appointment[], todayKey: string): TrendsDatum[] {
  return Array.from({ length: 8 }, (_, index) => {
    const startOffset = -49 + index * 7;
    const startKey = addDaysToKey(todayKey, startOffset);
    const endKey = addDaysToKey(todayKey, startOffset + 6);
    const inWeek = appointments.filter(
      (a) => a.date >= startKey && a.date <= endKey && a.status !== "rejected",
    );
    return {
      label: formatDateLabel(startKey).replace(/,?\s*\d{4}$/, ""),
      fullLabel: `${formatDateLabel(startKey)} â€“ ${formatDateLabel(endKey)}`,
      total: inWeek.length,
      completed: inWeek.filter((a) => a.status === "completed").length,
    };
  });
}

export function filterAppointments(
  appointments: Appointment[],
  filters: { search: string; status: AppointmentStatus | "all"; date: string },
): Appointment[] {
  const q = filters.search.trim().toLowerCase();
  return appointments
    .filter((a) => {
      if (filters.status !== "all" && a.status !== filters.status) return false;
      if (filters.date && a.date !== filters.date) return false;
      if (!q) return true;
      return (
        (a.patientName ?? "").toLowerCase().includes(q) ||
        (a.patientEmail ?? "").toLowerCase().includes(q) ||
        (a.patientPhone ?? "").toLowerCase().includes(q) ||
        (a.reason ?? "").toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const aActive = isActiveStatus(a.status) ? 0 : 1;
      const bActive = isActiveStatus(b.status) ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
}

