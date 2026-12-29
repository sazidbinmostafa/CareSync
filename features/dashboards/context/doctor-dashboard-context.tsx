"use client";

import { createContext, useContext, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";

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
  createInitialActivities,
  createInitialAppointments,
  createInitialSlots,
  mockDoctorProfile,
} from "@/features/dashboards/data/mock-dashboard-data";
import { useTodayKey } from "@/features/dashboards/hooks/use-today-key";
import {
  canTransitionStatus,
  STATUS_META,
  validateProfileInput,
  validateSlotInput,
} from "@/features/dashboards/services/dashboard-service";
import {
  FALLBACK_DATE_KEY,
  formatDateLabel,
  formatTime12h,
  shiftKeyBetween,
} from "@/features/dashboards/utils/date-time";

const emptySubscribe = () => () => {};
function useIsMounted() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

interface DoctorDashboardContextValue {
  todayKey: string;
  profile: DoctorProfile;
  appointments: Appointment[];
  slots: ScheduleSlot[];
  activities: DashboardActivity[];
  updateProfile: (input: ProfileUpdateInput) => ActionResult;
  changeAppointmentStatus: (id: string, nextStatus: AppointmentStatus, reason?: string) => ActionResult;
  addSlot: (input: SlotInput) => ActionResult;
  updateSlot: (id: string, input: SlotInput) => ActionResult;
  removeSlot: (id: string) => ActionResult;
  resetDemoData: () => void;
}

const DoctorDashboardContext = createContext<DoctorDashboardContextValue | null>(null);

const LOCAL_DEMO_NOTE = "Updated in local demo data only — not saved to a server.";

export function DoctorDashboardProvider({ children }: { children: ReactNode }) {
  const mounted = useIsMounted();
  const browserToday = useTodayKey();
  // Keep the rendered date stable through SSR + hydration to avoid text mismatches.
  const resolvedToday = mounted ? (browserToday ?? FALLBACK_DATE_KEY) : FALLBACK_DATE_KEY;
  const [referenceKey, setReferenceKey] = useState(FALLBACK_DATE_KEY);
  const idCounter = useRef(1000);

  const [profile, setProfile] = useState<DoctorProfile>(mockDoctorProfile);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    createInitialAppointments(referenceKey),
  );
  const [slots, setSlots] = useState<ScheduleSlot[]>(() =>
    createInitialSlots(referenceKey, createInitialAppointments(referenceKey)),
  );
  const [activities, setActivities] = useState<DashboardActivity[]>(() =>
    createInitialActivities(referenceKey),
  );

  // Rebase mock dates once the browser's local date is available (avoids SSR mismatch).
  if (referenceKey !== resolvedToday) {
    const previousRef = referenceKey;
    setReferenceKey(resolvedToday);
    setAppointments((prev) =>
      prev.map((apt) => ({
        ...apt,
        date: shiftKeyBetween(apt.date, previousRef, resolvedToday),
      })),
    );
    setSlots((prev) =>
      prev.map((slot) => ({
        ...slot,
        date: shiftKeyBetween(slot.date, previousRef, resolvedToday),
      })),
    );
  }

  const pushActivity = (entry: Omit<DashboardActivity, "id" | "dayOffset" | "timeLabel">) => {
    setActivities((prev) => [
      {
        ...entry,
        id: `act-local-${++idCounter.current}`,
        dayOffset: 0,
        timeLabel: "Just now",
      },
      ...prev,
    ].slice(0, 40));
  };

  const updateProfile = (input: ProfileUpdateInput): ActionResult => {
    const errors = validateProfileInput(input);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      toast.error(firstError);
      return { ok: false, error: firstError };
    }

    setProfile((prev) => ({
      ...prev,
      name: input.name.trim(),
      phone: input.phone.trim(),
      image: input.image.trim() || prev.image,
      specialization: input.specialization.trim(),
      department: input.department.trim(),
      qualifications: input.qualifications.trim(),
      experienceYears: input.experienceYears,
      consultationFee: input.consultationFee,
      bio: input.bio.trim(),
      practiceLocation: input.practiceLocation.trim(),
      city: input.city.trim(),
    }));

    pushActivity({
      type: "profile",
      title: "Doctor profile updated",
      description: `${input.name.trim()} updated professional details in demo data.`,
    });
    toast.success("Profile updated", { description: LOCAL_DEMO_NOTE });
    return { ok: true };
  };

  const changeAppointmentStatus = (
    id: string,
    nextStatus: AppointmentStatus,
    reason?: string,
  ): ActionResult => {
    const target = appointments.find((apt) => apt.id === id);
    if (!target) {
      return { ok: false, error: "Appointment not found." };
    }
    if (!canTransitionStatus(target.status, nextStatus)) {
      const message = `Cannot change a ${target.status} appointment to ${nextStatus}.`;
      toast.error(message);
      return { ok: false, error: message };
    }

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === id
          ? {
              ...apt,
              status: nextStatus,
              rejectionReason: nextStatus === "rejected" ? reason || "Declined by doctor" : undefined,
            }
          : apt,
      ),
    );

    if (nextStatus === "rejected") {
      setSlots((prev) =>
        prev.map((slot) =>
          slot.appointmentId === id
            ? { ...slot, status: "available", appointmentId: undefined }
            : slot,
        ),
      );
    }

    const actionTitle =
      nextStatus === "confirmed"
        ? "Appointment request accepted"
        : nextStatus === "rejected"
          ? "Appointment request rejected"
          : "Appointment marked completed";

    pushActivity({
      type: "status",
      title: actionTitle,
      description: `${target.patientName} — ${formatDateLabel(target.date)} at ${formatTime12h(target.startTime)} (${STATUS_META[nextStatus].label}).`,
      status: nextStatus,
    });

    toast.success(actionTitle, {
      description: `${target.patientName} • ${formatDateLabel(target.date)}. ${LOCAL_DEMO_NOTE}`,
    });
    return { ok: true };
  };

  const addSlot = (input: SlotInput): ActionResult => {
    const check = validateSlotInput(input, slots, appointments);
    if (!check.valid) {
      toast.error(check.error);
      return { ok: false, error: check.error };
    }

    const status: ScheduleSlot["status"] = input.kind === "blocked" ? "blocked" : "available";
    const newSlot: ScheduleSlot = {
      id: `slot-local-${++idCounter.current}`,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      status,
    };

    setSlots((prev) => [...prev, newSlot]);
    pushActivity({
      type: "schedule",
      title: status === "blocked" ? "Time slot blocked" : "Availability slot added",
      description: `${formatDateLabel(input.date)} • ${formatTime12h(input.startTime)} – ${formatTime12h(input.endTime)}`,
    });
    toast.success(status === "blocked" ? "Time slot blocked" : "Availability slot added", {
      description: LOCAL_DEMO_NOTE,
    });
    return { ok: true };
  };

  const updateSlot = (id: string, input: SlotInput): ActionResult => {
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

    setSlots((prev) =>
      prev.map((slot) =>
        slot.id === id
          ? { ...slot, date: input.date, startTime: input.startTime, endTime: input.endTime }
          : slot,
      ),
    );

    pushActivity({
      type: "schedule",
      title: "Availability slot updated",
      description: `${formatDateLabel(input.date)} • ${formatTime12h(input.startTime)} – ${formatTime12h(input.endTime)}`,
    });
    toast.success("Time slot updated", { description: LOCAL_DEMO_NOTE });
    return { ok: true };
  };

  const removeSlot = (id: string): ActionResult => {
    const existing = slots.find((slot) => slot.id === id);
    if (!existing || existing.status !== "available") {
      const message = "Only available slots can be removed.";
      toast.error(message);
      return { ok: false, error: message };
    }

    setSlots((prev) => prev.filter((slot) => slot.id !== id));
    pushActivity({
      type: "schedule",
      title: "Availability slot removed",
      description: `${formatDateLabel(existing.date)} • ${formatTime12h(existing.startTime)} – ${formatTime12h(existing.endTime)}`,
    });
    toast.success("Time slot removed", { description: LOCAL_DEMO_NOTE });
    return { ok: true };
  };

  const resetDemoData = () => {
    const freshAppointments = createInitialAppointments(resolvedToday);
    setAppointments(freshAppointments);
    setSlots(createInitialSlots(resolvedToday, freshAppointments));
    setProfile(mockDoctorProfile);
    setActivities(createInitialActivities(resolvedToday));
    toast.success("Demo data reset", {
      description: "Local mock appointments, schedule, and profile restored.",
    });
  };

  const value: DoctorDashboardContextValue = {
    todayKey: resolvedToday,
    profile,
    appointments,
    slots,
    activities,
    updateProfile,
    changeAppointmentStatus,
    addSlot,
    updateSlot,
    removeSlot,
    resetDemoData,
  };

  return <DoctorDashboardContext.Provider value={value}>{children}</DoctorDashboardContext.Provider>;
}

export function useDoctorDashboard(): DoctorDashboardContextValue {
  const context = useContext(DoctorDashboardContext);
  if (!context) {
    throw new Error("useDoctorDashboard must be used inside DoctorDashboardProvider");
  }
  return context;
}
