
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api-fetch";
import type {
  PatientAppointment,
  PatientDashboardData,
  PatientInfo,
  SavedDoctor,
} from "../types/patient-dashboard.types";


interface PatientDashboardContextValue extends PatientDashboardData {
  loading: boolean;
  error: string | null;
  refreshDashboard: () => Promise<void>;
//   cancelAppointment: (id: string) => Promise<boolean>;
  removeSavedDoctor: (id: string) => Promise<void>;
  saveDoctor: (doctor: SavedDoctor) => Promise<void>;
}

const PatientDashboardContext =
  createContext<PatientDashboardContextValue | null>(null);

const EMPTY_PATIENT: PatientInfo = {
  id: "",
  fullName: "",
  email: "",
  phone: "",
  image: "",
};

const EMPTY_DASHBOARD: PatientDashboardData = {
  patient: EMPTY_PATIENT,
  appointments: [],
  payments: [],
  savedDoctors: [],
};

type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getString(...values: unknown[]): string {
  const value = values.find(
    (item) => typeof item === "string" && item.trim().length > 0,
  );

  return typeof value === "string" ? value : "";
}

function getNumber(...values: unknown[]): number {
  const value = values.find(
    (item) => typeof item === "number" && Number.isFinite(item),
  );

  return typeof value === "number" ? value : 0;
}

function getObject(value: unknown): ApiRecord {
  return isRecord(value) ? value : {};
}

/**
 * Supports the standard sendSuccess response envelope.
 */
function unwrapData(value: unknown): unknown {
  let result = value;

  while (
    isRecord(result) &&
    "data" in result &&
    result.data !== undefined
  ) {
    result = result.data;
  }

  return result;
}

function getApiArray(
  response: unknown,
  property: string,
): unknown[] {
  if (isRecord(response) && Array.isArray(response[property])) {
    return response[property];
  }

  const data = unwrapData(response);

  if (Array.isArray(data)) {
    return data;
  }

  if (isRecord(data) && Array.isArray(data[property])) {
    return data[property];
  }

  return [];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function mapPatientProfile(value: unknown): PatientInfo {
  const profile = getObject(unwrapData(value));

  return {
    id: getString(profile.id, profile._id),
    fullName: getString(profile.name, profile.fullName),
    email: getString(profile.email),
    phone: getString(profile.phone),
    image: getString(profile.image, profile.imageUrl),
  };
}

function mapSavedDoctor(value: unknown): SavedDoctor {
  const item = getObject(value);

  // The backend returns public doctor DTOs and also includes a nested doctor.
  const doctor = getObject(item.doctor);
  const source = Object.keys(doctor).length > 0 ? doctor : item;

  return {
    id: getString(
      item.doctorId,
      source.id,
      source._id,
      item.id,
      item._id,
    ),
    name: getString(source.fullName, source.name),
    image: getString(
      source.profileImage,
      source.image,
      source.imageUrl,
    ),
    specialty: getString(
      source.specialization,
      source.specialty,
    ),
    experience: getNumber(
      source.experienceYears,
      source.experience,
    ),
    consultationFee: getNumber(
      source.consultationFee,
      source.fee,
    ),
    rating: getNumber(source.rating),
    location: getString(
      source.practiceLocation,
      source.location,
      source.address,
      source.city,
    ),
  };
}

function mapAppointment(value: unknown): PatientAppointment {
  const item = getObject(value);
  const doctor = getObject(item.doctor);

  const rawStatus = getString(item.status).toLowerCase();

  const status: PatientAppointment["status"] =
    rawStatus === "confirmed" ||
    rawStatus === "completed" ||
    rawStatus === "cancelled"
      ? rawStatus
      : "pending";

  const rawConsultationType = getString(
    item.consultationType,
    item.consultationMode,
  ).toLowerCase();

  return {
    id: getString(item.id, item._id),
    doctorId: getString(
      item.doctorId,
      doctor.id,
      doctor._id,
    ),
    doctorName: getString(
      item.doctorName,
      doctor.fullName,
      doctor.name,
    ),
    doctorImage: getString(
      item.doctorImage,
      doctor.profileImage,
      doctor.image,
    ),
    specialty: getString(
      item.specialty,
      item.specialization,
      doctor.specialization,
      doctor.specialty,
    ),
    appointmentDate: getString(
      item.appointmentDate,
      item.date,
    ),
    appointmentTime: getString(
      item.appointmentTime,
      item.startTime,
    ),
    consultationFee: getNumber(
      item.consultationFee,
      item.fee,
    ),
    consultationType:
      rawConsultationType === "online"
        ? "online"
        : "in-person",
    status,
  };
}


export function PatientDashboardProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [data, setData] = useState<PatientDashboardData>(EMPTY_DASHBOARD);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const [profileResult, appointmentsResult, savedDoctorsResult] =
      await Promise.allSettled([
        apiFetch<unknown>("/users/me"),
        apiFetch<unknown>("/appointments/my"),
        apiFetch<unknown>("/users/me/saved-doctors"),
      ]);

    const errors: string[] = [];

    const nextData: PatientDashboardData = {
      patient: EMPTY_PATIENT,
      appointments: [],
      payments: [],
      savedDoctors: [],
    };

    if (profileResult.status === "fulfilled") {
      nextData.patient = mapPatientProfile(profileResult.value);
    } else {
      errors.push(`Profile: ${getErrorMessage(profileResult.reason)}`);
    }

    if (appointmentsResult.status === "fulfilled") {
      nextData.appointments = getApiArray(
        appointmentsResult.value,
        "appointments",
      ).map(mapAppointment);
    } else {
      errors.push(
        `Appointments: ${getErrorMessage(appointmentsResult.reason)}`,
      );
    }

    if (savedDoctorsResult.status === "fulfilled") {
      nextData.savedDoctors = getApiArray(
        savedDoctorsResult.value,
        "savedDoctors",
      ).map(mapSavedDoctor);
    } else {
      errors.push(
        `Saved specialists: ${getErrorMessage(savedDoctorsResult.reason)}`,
      );
    }

    setData(nextData);
    setError(errors.length > 0 ? errors.join(" | ") : null);

    return errors;
  }, []);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const errors = await loadDashboard();

        if (!active) return;

        if (errors.length > 0) {
          toast.error("Some dashboard information could not be loaded.");
        }
      } catch (err) {
        if (!active) return;

        setError(getErrorMessage(err));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void initialize();

    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const refreshDashboard = useCallback(async () => {
    setLoading(true);

    try {
      const errors = await loadDashboard();

      if (errors.length > 0) {
        toast.error("Some dashboard information could not be refreshed.");
      } else {
        toast.success("Dashboard refreshed successfully.");
      }
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [loadDashboard]);



  const removeSavedDoctor = useCallback(
    async (id: string): Promise<void> => {
      try {
        const response = await apiFetch<unknown>(
          `/users/me/saved-doctors/${encodeURIComponent(id)}`,
          {
            method: "DELETE",
          },
        );

        const savedDoctors = getApiArray(
          response,
          "savedDoctors",
        ).map(mapSavedDoctor);

        setData((previous: PatientDashboardData) => ({
          ...previous,
          savedDoctors,
        }));

        toast.success("Specialist removed from saved list.");
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
    [],
  );

  const saveDoctor = useCallback(
    async (doctor: SavedDoctor): Promise<void> => {
      if (!doctor.id) {
        toast.error("Invalid specialist.");
        return;
      }

      if (data.savedDoctors.some((item : SavedDoctor) => item.id === doctor.id)) {
        toast.info("This specialist is already saved.");
        return;
      }

      try {
        const response = await apiFetch<unknown>(
          `/users/me/saved-doctors/${encodeURIComponent(doctor.id)}`,
          {
            method: "PUT",
          },
        );

        const savedDoctors = getApiArray(
          response,
          "savedDoctors",
        ).map(mapSavedDoctor);

        setData((previous : PatientDashboardData) => ({
          ...previous,
          savedDoctors,
        }));

        toast.success("Specialist saved successfully.");
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
    [data.savedDoctors],
  );

  const value: PatientDashboardContextValue = {
    ...data,
    loading,
    error,
    refreshDashboard,
    removeSavedDoctor,
    saveDoctor,
  };

  return (
    <PatientDashboardContext.Provider value={value}>
      {children}
    </PatientDashboardContext.Provider>
  );
}

export function usePatientDashboard() {
  const context = useContext(PatientDashboardContext);

  if (!context) {
    throw new Error(
      "usePatientDashboard must be used inside PatientDashboardProvider",
    );
  }

  return context;
}
