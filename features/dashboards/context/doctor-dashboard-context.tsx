"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api-fetch";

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
  formatDateLabel,
  formatTime12h,
} from "@/features/dashboards/utils/date-time";

interface DoctorDashboardContextValue {
  todayKey: string;
  profile: DoctorProfile | null;
  appointments: Appointment[];
  slots: ScheduleSlot[];
  activities: DashboardActivity[];
  loading: boolean;
  error: string | null;
  refreshDashboard: () => Promise<void>;
  updateProfile: (input: ProfileUpdateInput) => Promise<ActionResult>;
  changeAppointmentStatus: (
    id: string,
    nextStatus: AppointmentStatus,
    reason?: string,
  ) => Promise<ActionResult>;
  addSlot: (input: SlotInput) => Promise<ActionResult>;
  updateSlot: (id: string, input: SlotInput) => Promise<ActionResult>;
  removeSlot: (id: string) => Promise<ActionResult>;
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
  appointments: Appointment[];
  slots: ScheduleSlot[];
  errors: string[];
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null;
}

function unwrapData<T>(response: ApiResponse<T> | T): T {
  if (isRecord(response) && "data" in response) {
    return response.data as T;
  }

  return response as T;
}

function getArray<T>(response: unknown, keys: string[]): T[] {
  const data = unwrapData(response as ApiResponse<unknown>);

  if (Array.isArray(data)) return data as T[];

  if (isRecord(data)) {
    for (const key of keys) {
      const value = data[key];

      if (Array.isArray(value)) {
        return value as T[];
      }
    }
  }

  return [];
}

function getString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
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
    name: getString(profile.fullName, getString(profile.name)),
    email: getString(profile.email),
    phone: getString(profile.phone),
    image: getString(profile.profileImage, getString(profile.image)),
    specialization: getString(profile.specialization),
    department: getString(
      profile.departmentName,
      getString(profile.department),
    ),
    qualifications: getString(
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
    practiceLocation: getString(
      profile.practiceLocation,
      getString(profile.location),
    ),
    city: getString(profile.city),
    verified: profile.verified === true,
    rating: getNumber(profile.rating),
    reviews: getNumber(profile.reviews),
  };
}

function mapAppointment(data: ApiRecord): Appointment {
  return {
    id: getString(data.id, getString(data._id)),
    patientName: getString(data.patientName),
    patientEmail: getString(data.patientEmail),
    patientPhone: getString(data.patientPhone),
    patientAge: getNumber(data.patientAge),
    date: getString(data.date),
    startTime: getString(data.startTime),
    endTime: getString(data.endTime),
    fee: getNumber(data.fee, getNumber(data.consultationFee)),
    status: getString(data.status, "pending") as AppointmentStatus,
    consultationType: getString(
      data.consultationType,
      "In-person",
    ) as Appointment["consultationType"],
    reason: getString(data.reason),
    notes: getString(data.notes) || undefined,
    rejectionReason: getString(data.rejectionReason) || undefined,
    bookedDayOffset: 0,
  };
}

function mapSlot(data: ApiRecord): ScheduleSlot {
  return {
    id: getString(data.id, getString(data._id)),
    date: getString(data.date),
    startTime: getString(data.startTime),
    endTime: getString(data.endTime),
    status: getString(
      data.status,
      "available",
    ) as ScheduleSlot["status"],
    appointmentId: getString(data.appointmentId) || undefined,
  };
}

function mapSlotInput(input: SlotInput): string {
  return JSON.stringify({
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    status: input.kind === "blocked" ? "blocked" : "available",
  });
}

function getTodayKey(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

async function fetchDashboardData(): Promise<DashboardData> {
  const [profileResult, appointmentResult, slotResult] =
    await Promise.allSettled([
      apiFetch<unknown>("/doctors/me", { auth: true }),
      apiFetch<unknown>("/operator/appointments", { auth: true }),
      apiFetch<unknown>("/operator/slots", { auth: true }),
    ]);

  const errors: string[] = [];

  let profile: DoctorProfile | null = null;
  let appointments: Appointment[] = [];
  let slots: ScheduleSlot[] = [];

  if (profileResult.status === "fulfilled") {
    try {
      profile = mapDoctorProfile(profileResult.value);
    } catch (error) {
      errors.push(getErrorMessage(error));
    }
  } else {
    errors.push(
      `Doctor profile: ${getErrorMessage(profileResult.reason)}`,
    );
  }

  if (appointmentResult.status === "fulfilled") {
    try {
      appointments = getArray<ApiRecord>(
        appointmentResult.value,
        ["appointments"],
      ).map(mapAppointment);
    } catch (error) {
      errors.push(getErrorMessage(error));
    }
  } else {
    errors.push(
      `Appointments: ${getErrorMessage(appointmentResult.reason)}`,
    );
  }

  if (slotResult.status === "fulfilled") {
    try {
      slots = getArray<ApiRecord>(
        slotResult.value,
        ["slots"],
      ).map(mapSlot);
    } catch (error) {
      errors.push(getErrorMessage(error));
    }
  } else {
    errors.push(
      `Schedule: ${getErrorMessage(slotResult.reason)}`,
    );
  }

  return {
    profile,
    appointments,
    slots,
    errors,
  };
}

export function DoctorDashboardProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTodayKey(getTodayKey());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const applyDashboardData = useCallback((data: DashboardData) => {
    setProfile(data.profile);
    setAppointments(data.appointments);
    setSlots(data.slots);

    const nextError = data.errors.length
      ? data.errors.join(" ")
      : null;

    setError(nextError);

    if (nextError) {
      toast.error("Some dashboard data could not be loaded.", {
        description: nextError,
      });
    }
  }, []);

  // Initial loading: state updates happen after the asynchronous
  // API request completes, not synchronously inside the effect.
  useEffect(() => {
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
          toast.error("Unable to load dashboard", {
            description: message,
          });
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
  }, [applyDashboardData]);

  const refreshDashboard = useCallback(async () => {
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
  }, [applyDashboardData]);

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

      try {
        await apiFetch("/doctors/me", {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            fullName: input.name.trim(),
            profileImage: input.image.trim(),
            specialization: input.specialization.trim(),
            qualifications: input.qualifications
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
            experienceYears: input.experienceYears,
            consultationFee: input.consultationFee,
            bio: input.bio.trim(),
            practiceLocation: input.practiceLocation.trim(),
            city: input.city.trim(),
          }),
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

      try {
        await apiFetch(`/operator/appointments/${id}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            status: nextStatus,
            ...(nextStatus === "rejected"
              ? {
                rejectionReason:
                  reason?.trim() || "Declined by doctor",
              }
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
          description: `${target.patientName} • ${formatDateLabel(target.date)} at ${formatTime12h(target.startTime)}.`,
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
        await apiFetch("/operator/slots", {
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
        await apiFetch(`/operator/slots/${id}`, {
          method: "PATCH",
          auth: true,
          body: mapSlotInput(input),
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

      if (!existing || existing.status !== "available") {
        const message = "Only available slots can be removed.";

        toast.error(message);
        return { ok: false, error: message };
      }

      try {
        await apiFetch(`/operator/slots/${id}`, {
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

  const activities: DashboardActivity[] = [];
  if(!todayKey){
    return <>Loading...</>
  }

  const value: DoctorDashboardContextValue = {
    todayKey,
    profile,
    appointments,
    slots,
    activities,
    loading,
    error,
    refreshDashboard,
    updateProfile,
    changeAppointmentStatus,
    addSlot,
    updateSlot,
    removeSlot,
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
