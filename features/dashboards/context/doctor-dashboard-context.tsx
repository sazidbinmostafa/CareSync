"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api-fetch";
import { useSession } from "@/lib/auth-client";
import { getOperatorAppointments } from "@/lib/appointment-service";
import {
  getOperatorPayments,
  type PaymentDto,
} from "@/lib/payment-service";

import type {
  ActionResult,
  Appointment,
  AppointmentStatus,
  DashboardActivity,
  DoctorProfile,
  ProfileUpdateInput,
  ScheduleSlot,
  SlotInput,
} from "@/types/dashboard";

import {
  canTransitionStatus,
  validateProfileInput,
  validateSlotInput,
} from "@/features/dashboards/services/dashboard-service";

import {
  diffDaysKey,
  formatDateLabel,
  formatTime12h,
  toDateKey,
} from "@/features/dashboards/utils/date-time";

interface DepartmentOption {
  id: string;
  name: string;
  slug: string;
}

interface DoctorDashboardContextValue {
  todayKey: string;
  profile: DoctorProfile | null;
  departments: DepartmentOption[];
  appointments: Appointment[];
  payments: PaymentDto[];
  slots: ScheduleSlot[];
  activities: DashboardActivity[];
  loading: boolean;
  error: string | null;
  refreshDashboard: () => Promise<void>;
  createProfile: (input: ProfileUpdateInput) => Promise<ActionResult>;
  updateProfile: (input: ProfileUpdateInput) => Promise<ActionResult>;
  changeAppointmentStatus: (
    id: string,
    nextStatus: AppointmentStatus,
    reason?: string,
  ) => Promise<ActionResult>;
  addSlot: (input: SlotInput) => Promise<ActionResult>;
  updateSlot: (id: string, input: SlotInput) => Promise<ActionResult>;
  removeSlot: (id: string) => Promise<ActionResult>;
  blockSlot: (id: string) => Promise<ActionResult>;
  unblockSlot: (id: string) => Promise<ActionResult>;
}

const DoctorDashboardContext =
  createContext<DoctorDashboardContextValue | null>(null);

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

type ApiRecord = Record<string, unknown>;

interface DashboardData {
  profile: DoctorProfile | null;
  departments: DepartmentOption[];
  appointments: Appointment[];
  payments: PaymentDto[];
  slots: ScheduleSlot[];
  errors: string[];
}

const APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "rejected",
  "cancelled",
  "expired",
];

const SLOT_STATUSES = ["available", "held", "booked", "blocked"] as const;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

function getErrorStatus(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status;
  if (isRecord(error) && typeof error.status === "number") return error.status;
  return undefined;
}

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNotFoundError(error: unknown): boolean {
  return getErrorStatus(error) === 404;
}

function unwrapData<T>(response: ApiResponse<T> | T): T {
  if (isRecord(response) && "data" in response) {
    return response.data as T;
  }

  return response as T;
}

function getArray<T>(response: unknown, keys: string[]): T[] {
  if (Array.isArray(response)) return response as T[];

  if (isRecord(response)) {
    for (const key of keys) {
      if (Array.isArray(response[key])) return response[key] as T[];
    }
  }

  const data = unwrapData(response as ApiResponse<unknown>);
  if (Array.isArray(data)) return data as T[];

  if (isRecord(data)) {
    for (const key of keys) {
      const value = data[key];
      if (Array.isArray(value)) return value as T[];
    }
  }

  return [];
}

function getString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) return value.trim();
  }
  return "";
}

function getNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallback;
}

function mapDoctorProfile(data: unknown): DoctorProfile {
  const profile = unwrapData(data as ApiResponse<ApiRecord>);

  if (!isRecord(profile)) {
    throw new Error("Invalid doctor profile response.");
  }

  const qualifications = Array.isArray(profile.qualifications)
    ? profile.qualifications.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  return {
    id: getString(profile.id, getString(profile._id)),
    departmentId: getString(profile.departmentId),
    registrationNumber: getString(profile.registrationNumber),
    name: firstString(profile.fullName, profile.name),
    image: firstString(profile.profileImage, profile.image),
    specialization: getString(profile.specialization),
    department: getString(
      profile.departmentName,
      getString(profile.department),
    ),
    qualifications: firstString(
      profile.qualificationsText,
      qualifications.join(", "),
    ),
    experienceYears: getNumber(
      profile.experienceYears,
      getNumber(profile.experience),
    ),
    consultationFee: getNumber(
      profile.consultationFee,
      getNumber(profile.fee),
    ),
    bio: getString(profile.bio),
    practiceLocation: firstString(
      profile.practiceLocation,
      profile.location,
    ),
    city: getString(profile.city),
    verified:
      profile.verified === true ||
      (profile.verificationStatus === "approved" &&
        profile.status !== "suspended"),
    verificationStatus: getString(profile.verificationStatus) || undefined,
    rating: getNumber(profile.rating),
    reviews: getNumber(profile.reviews),
  };
}

function mapDepartment(data: ApiRecord): DepartmentOption {
  return {
    id: getString(data.id, getString(data._id)),
    name: getString(data.name),
    slug: getString(data.slug),
  };
}

function mapAppointment(data: ApiRecord): Appointment {
  const patient = isRecord(data.patient) ? data.patient : null;
  const rawStatus = getString(data.status, "pending") as AppointmentStatus;
  const status = APPOINTMENT_STATUSES.includes(rawStatus)
    ? rawStatus
    : "pending";
  const rawMode = getString(data.consultationType).toLowerCase();

  return {
    id: getString(data.id, getString(data._id)),
    patientName: firstString(patient?.name, data.patientName) || "Patient",
    patientEmail: firstString(patient?.email, data.patientEmail),
    patientPhone: firstString(patient?.phone, data.patientPhone),
    date: firstString(data.appointmentDate, data.date),
    startTime: firstString(data.startTime, data.appointmentTime),
    endTime: getString(data.endTime),
    fee: getNumber(data.consultationFee, getNumber(data.fee)),
    status,
    consultationType: rawMode === "online" ? "Online" : "In-person",
    reason: getString(data.reason),
    paymentStatus: getString(data.paymentStatus) || undefined,
    notes: getString(data.notes) || undefined,
    rejectionReason: getString(data.rejectionReason) || undefined,
    cancellationReason: getString(data.cancellationReason) || undefined,
    createdAt: getString(data.createdAt) || undefined,
    updatedAt: getString(data.updatedAt) || undefined,
  };
}

function mapSlot(data: ApiRecord): ScheduleSlot {
  const rawStatus = getString(data.status, "available") as ScheduleSlot["status"];
  return {
    id: getString(data.id, getString(data._id)),
    date: getString(data.date),
    startTime: getString(data.startTime),
    endTime: getString(data.endTime),
    status: SLOT_STATUSES.includes(rawStatus) ? rawStatus : "available",
    appointmentId: getString(data.appointmentId) || undefined,
    consultationFee:
      typeof data.consultationFee === "number" &&
      Number.isFinite(data.consultationFee)
        ? data.consultationFee
        : undefined,
    consultationMode: getString(data.consultationMode) || undefined,
  };
}

function mapSlotInput(input: SlotInput): string {
  return JSON.stringify({
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    status: input.kind === "blocked" ? "blocked" : "available",
    ...(typeof input.consultationFee === "number" &&
    Number.isFinite(input.consultationFee) &&
    input.consultationFee >= 0
      ? { consultationFee: input.consultationFee }
      : {}),
    ...(input.consultationMode && input.consultationMode.trim()
      ? { consultationMode: input.consultationMode.trim() }
      : {}),
  });
}

function mapProfileInput(input: ProfileUpdateInput) {
  return {
    fullName: input.name.trim(),
    profileImage: input.image.trim(),
    specialization: input.specialization.trim(),
    departmentId: input.departmentId,
    registrationNumber: input.registrationNumber.trim(),
    qualifications: input.qualifications
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    experienceYears: input.experienceYears,
    consultationFee: input.consultationFee,
    bio: input.bio.trim(),
    practiceLocation: input.practiceLocation.trim(),
    city: input.city.trim(),
  };
}

function getTodayKey(): string {
  return toDateKey(new Date());
}

const emptySubscribe = () => () => {};
const getServerTodayKey = () => "";

async function fetchDashboardData(): Promise<DashboardData> {
  const [
    profileResult,
    appointmentResult,
    paymentResult,
    slotResult,
    departmentResult,
  ] = await Promise.allSettled([
    apiFetch<unknown>("/doctors/me", { auth: true }),
    getOperatorAppointments(),
    getOperatorPayments(),
    apiFetch<unknown>("/slots/my", { auth: true }),
    apiFetch<unknown>("/departments", { query: { limit: 100 } }),
  ]);

  const errors: string[] = [];

  let profile: DoctorProfile | null = null;
  let departments: DepartmentOption[] = [];
  let appointments: Appointment[] = [];
  let payments: PaymentDto[] = [];
  let slots: ScheduleSlot[] = [];

  // A missing doctor profile (404) is a normal state for new operator accounts.
  if (profileResult.status === "fulfilled") {
    try {
      profile = mapDoctorProfile(profileResult.value);
    } catch (error) {
      errors.push(`Doctor profile: ${getErrorMessage(error)}`);
    }
  } else if (!isNotFoundError(profileResult.reason)) {
    errors.push(
      `Doctor profile: ${getErrorMessage(profileResult.reason)}`,
    );
  }

  if (appointmentResult.status === "fulfilled") {
    appointments = appointmentResult.value.map((item) =>
      mapAppointment(item as unknown as ApiRecord),
    );
  } else {
    errors.push(
      `Appointments: ${getErrorMessage(appointmentResult.reason)}`,
    );
  }

  if (paymentResult.status === "fulfilled") {
    payments = paymentResult.value;
  } else {
    const status = getErrorStatus(paymentResult.reason);
    // Operators without a doctor profile have no scoped payments yet.
    if (status !== 400 && status !== 404) {
      errors.push(`Payments: ${getErrorMessage(paymentResult.reason)}`);
    }
  }

  if (slotResult.status === "fulfilled") {
    try {
      slots = getArray<ApiRecord>(slotResult.value, ["slots"]).map(mapSlot);
    } catch (error) {
      errors.push(`Schedule: ${getErrorMessage(error)}`);
    }
  } else {
    errors.push(
      `Schedule: ${getErrorMessage(slotResult.reason)}`,
    );
  }

  if (departmentResult.status === "fulfilled") {
    try {
      departments = getArray<ApiRecord>(
        departmentResult.value,
        ["departments"],
      )
        .filter((department) => department.isActive !== false)
        .map(mapDepartment)
        .filter((department) => department.id && department.name);
    } catch (error) {
      errors.push(`Departments: ${getErrorMessage(error)}`);
    }
  } else {
    errors.push(
      `Departments: ${getErrorMessage(departmentResult.reason)}`,
    );
  }

  return {
    profile,
    departments,
    appointments,
    payments,
    slots,
    errors,
  };
}

const ACTIVITY_TITLES: Record<AppointmentStatus, string> = {
  pending: "New appointment request",
  confirmed: "Appointment confirmed",
  completed: "Appointment completed",
  rejected: "Appointment rejected",
  cancelled: "Appointment cancelled",
  expired: "Appointment expired",
};

function buildActivities(
  appointments: Appointment[],
  todayKey: string,
): DashboardActivity[] {
  return appointments
    .map((apt) => {
      const stamp = apt.updatedAt || apt.createdAt || "";
      const date = stamp ? new Date(stamp) : null;
      if (!date || Number.isNaN(date.getTime())) return null;
      const iso = date.toISOString();
      const dayOffset = diffDaysKey(todayKey, toDateKey(date));
      return {
        id: `${apt.id}-${apt.status}`,
        type: apt.status === "pending" ? ("booking" as const) : ("status" as const),
        title: ACTIVITY_TITLES[apt.status] ?? "Appointment updated",
        description: `${apt.patientName} • ${formatDateLabel(apt.date)} at ${formatTime12h(apt.startTime)}`,
        createdAt: iso,
        timeLabel: date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
        dayOffset,
        status: apt.status,
        sortMs: date.getTime(),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.sortMs - a.sortMs)
    .slice(0, 6)
    .map((entry) => ({
      id: entry.id,
      type: entry.type,
      title: entry.title,
      description: entry.description,
      createdAt: entry.createdAt,
      timeLabel: entry.timeLabel,
      dayOffset: entry.dayOffset,
      status: entry.status,
    }));
}

export function DoctorDashboardProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session, isPending: sessionPending } = useSession();
  const userRole = (session?.user as { role?: string | null } | undefined)?.role;
  const canLoad =
    !sessionPending && Boolean(session?.user) && userRole === "operator";

  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const todayKey = useSyncExternalStore(
    emptySubscribe,
    getTodayKey,
    getServerTodayKey,
  );

  const applyDashboardData = useCallback((data: DashboardData) => {
    setProfile(data.profile);
    setDepartments(data.departments);
    setAppointments(data.appointments);
    setPayments(data.payments);
    setSlots(data.slots);

    const nextError = data.errors.length
      ? data.errors.join(" ")
      : null;

    setError(nextError);

    if (nextError) {
      console.error("Doctor dashboard partial load error:", nextError);
    }
  }, []);

  useEffect(() => {
    if (sessionPending) return;

    if (!canLoad) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const data = await fetchDashboardData();

        if (!cancelled) {
          applyDashboardData(data);
        }
      } catch (err) {
        if (!cancelled) {
          const message = getErrorMessage(err);
          setError(message);

          console.error("Unable to load doctor dashboard:", message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [canLoad, sessionPending, applyDashboardData]);

  const refreshDashboard = useCallback(async () => {
    if (!canLoad) return;
    setLoading(true);

    try {
      const data = await fetchDashboardData();

      applyDashboardData(data);

      if (data.errors.length) {
        throw new Error(data.errors.join(" "));
      }
    } finally {
      setLoading(false);
    }
  }, [canLoad, applyDashboardData]);

  const createProfile = useCallback(
    async (input: ProfileUpdateInput): Promise<ActionResult> => {
      const errors = validateProfileInput(input);
      const firstError = Object.values(errors)[0];

      if (firstError) {
        toast.error(firstError);
        return { ok: false, error: firstError };
      }

      if (!input.departmentId) {
        const message = "Please select a department.";
        toast.error(message);
        return { ok: false, error: message };
      }

      if (!input.registrationNumber.trim()) {
        const message = "Please enter your registration number.";
        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch("/doctors/profile", {
          method: "POST",
          auth: true,
          body: JSON.stringify(mapProfileInput(input)),
        });

        await refreshDashboard();

        toast.success("Doctor profile created. It is pending admin verification before appearing publicly.");

        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);

        toast.error("Unable to create doctor profile", {
          description: message,
        });

        return { ok: false, error: message };
      }
    },
    [refreshDashboard],
  );

  const updateProfile = useCallback(
    async (input: ProfileUpdateInput): Promise<ActionResult> => {
      const errors = validateProfileInput(input);
      const firstError = Object.values(errors)[0];

      if (firstError) {
        toast.error(firstError);
        return { ok: false, error: firstError };
      }

      if (!profile) {
        const message = "Doctor profile not found.";
        toast.error(message);
        return { ok: false, error: message };
      }

      if (!input.departmentId) {
        const message = "Please select a department.";
        toast.error(message);
        return { ok: false, error: message };
      }

      if (!input.registrationNumber.trim()) {
        const message = "Please enter your registration number.";
        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch("/doctors/me", {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(mapProfileInput(input)),
        });

        await refreshDashboard();

        toast.success("Profile updated successfully.");

        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);

        toast.error("Unable to update profile", {
          description: message,
        });

        return { ok: false, error: message };
      }
    },
    [profile, refreshDashboard],
  );

  const changeAppointmentStatus = useCallback(
    async (
      id: string,
      nextStatus: AppointmentStatus,
      reason?: string,
    ): Promise<ActionResult> => {
      const target = appointments.find(
        (appointment) => appointment.id === id,
      );

      if (!target) {
        return {
          ok: false,
          error: "Appointment not found.",
        };
      }

      if (!canTransitionStatus(target.status, nextStatus)) {
        const message = `Cannot change a ${target.status} appointment to ${nextStatus}.`;

        toast.error(message);
        return { ok: false, error: message };
      }

      if (nextStatus === "rejected" && target.paymentStatus === "paid") {
        const message = "Paid appointments cannot be rejected online. Please contact support.";
        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch(`/appointments/${id}/status`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            status: nextStatus,
            ...(nextStatus === "rejected" && reason?.trim()
              ? { reason: reason.trim() }
              : {}),
          }),
        });

        await refreshDashboard();

        const actionTitle =
          nextStatus === "confirmed"
            ? "Appointment request accepted"
            : nextStatus === "rejected"
              ? "Appointment request rejected"
              : "Appointment marked completed";

        toast.success(actionTitle, {
          description: `${target.patientName} \u2022 ${formatDateLabel(target.date)} at ${formatTime12h(target.startTime)}.`,
        });

        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);

        toast.error("Unable to update appointment", {
          description: message,
        });

        return { ok: false, error: message };
      }
    },
    [appointments, refreshDashboard],
  );

  const addSlot = useCallback(
    async (input: SlotInput): Promise<ActionResult> => {
      const check = validateSlotInput(input, slots, appointments);

      if (!check.valid) {
        toast.error(check.error);
        return { ok: false, error: check.error };
      }

      try {
        await apiFetch("/slots", {
          method: "POST",
          auth: true,
          body: mapSlotInput(input),
        });

        await refreshDashboard();

        toast.success(
          input.kind === "blocked"
            ? "Time slot blocked."
            : "Availability slot added.",
        );

        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);

        toast.error("Unable to add time slot", {
          description: message,
        });

        return { ok: false, error: message };
      }
    },
    [appointments, slots, refreshDashboard],
  );

  const updateSlot = useCallback(
    async (id: string, input: SlotInput): Promise<ActionResult> => {
      const existing = slots.find((slot) => slot.id === id);

      if (!existing || existing.status !== "available") {
        const message = "Only available slots can be edited.";

        toast.error(message);
        return { ok: false, error: message };
      }

      const check = validateSlotInput(input, slots, appointments, id);

      if (!check.valid) {
        toast.error(check.error);
        return { ok: false, error: check.error };
      }

      try {
        await apiFetch(`/slots/${id}`, {
          method: "PATCH",
          auth: true,
          body: mapSlotInput({ ...input, kind: "available" }),
        });

        await refreshDashboard();

        toast.success("Time slot updated.");

        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);

        toast.error("Unable to update time slot", {
          description: message,
        });

        return { ok: false, error: message };
      }
    },
    [appointments, slots, refreshDashboard],
  );

  const removeSlot = useCallback(
    async (id: string): Promise<ActionResult> => {
      const existing = slots.find((slot) => slot.id === id);

      if (
        !existing ||
        (existing.status !== "available" && existing.status !== "blocked")
      ) {
        const message = "Only available or blocked slots can be removed.";

        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch(`/slots/${id}`, {
          method: "DELETE",
          auth: true,
        });

        await refreshDashboard();

        toast.success("Time slot removed.");

        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);

        toast.error("Unable to remove time slot", {
          description: message,
        });

        return { ok: false, error: message };
      }
    },
    [slots, refreshDashboard],
  );

  const blockSlot = useCallback(
    async (id: string): Promise<ActionResult> => {
      const existing = slots.find((slot) => slot.id === id);
      if (!existing || existing.status !== "available") {
        const message = "Only available slots can be blocked.";
        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch(`/slots/${id}/block`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({}),
        });
        await refreshDashboard();
        toast.success("Time slot blocked from booking.");
        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);
        toast.error("Unable to block time slot", { description: message });
        return { ok: false, error: message };
      }
    },
    [slots, refreshDashboard],
  );

  const unblockSlot = useCallback(
    async (id: string): Promise<ActionResult> => {
      const existing = slots.find((slot) => slot.id === id);
      if (!existing || existing.status !== "blocked") {
        const message = "Only blocked slots can be unblocked.";
        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch(`/slots/${id}/unblock`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({}),
        });
        await refreshDashboard();
        toast.success("Time slot is available for booking again.");
        return { ok: true };
      } catch (err) {
        const message = getErrorMessage(err);
        toast.error("Unable to unblock time slot", { description: message });
        return { ok: false, error: message };
      }
    },
    [slots, refreshDashboard],
  );

  const activities = useMemo(
    () => (todayKey ? buildActivities(appointments, todayKey) : []),
    [appointments, todayKey],
  );

  if (!todayKey) {
    return null;
  }

  const effectiveLoading = loading || sessionPending;

  const value: DoctorDashboardContextValue = {
    todayKey,
    profile,
    departments,
    appointments,
    payments,
    slots,
    activities,
    loading: effectiveLoading,
    error,
    refreshDashboard,
    createProfile,
    updateProfile,
    changeAppointmentStatus,
    addSlot,
    updateSlot,
    removeSlot,
    blockSlot,
    unblockSlot,
  };

  return (
    <DoctorDashboardContext.Provider value={value}>
      {children}
    </DoctorDashboardContext.Provider>
  );
}

export function useDoctorDashboard(): DoctorDashboardContextValue {
  const context = useContext(DoctorDashboardContext);

  if (!context) {
    throw new Error(
      "useDoctorDashboard must be used inside DoctorDashboardProvider",
    );
  }

  return context;
}
