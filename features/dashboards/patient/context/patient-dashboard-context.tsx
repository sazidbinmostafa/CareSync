
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { mockPatientData } from "../data/mock-patient-data";

import type {
  PatientDashboardData,
  SavedDoctor,
} from "../types/patient-dashboard.types";

import { canCancelAppointment } from "../services/patient-dashboard.service";

interface PatientDashboardContextValue extends PatientDashboardData {
  cancelAppointment: (id: string) => boolean;
  removeSavedDoctor: (id: string) => void;
  saveDoctor: (doctor: SavedDoctor) => void;
  resetDemoData: () => void;
}

const PatientDashboardContext =
  createContext<PatientDashboardContextValue | null>(null);

const DEMO_NOTE = "Changes are saved in local demo data only.";

export function PatientDashboardProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [data, setData] = useState<PatientDashboardData>(() =>
    structuredClone(mockPatientData),
  );

  const cancelAppointment = (id: string): boolean => {
    const appointment = data.appointments.find((item) => item.id === id);

    if (!appointment) {
      toast.error("Appointment not found.");
      return false;
    }

    if (!canCancelAppointment(appointment)) {
      toast.error("This appointment can no longer be cancelled.");
      return false;
    }

    setData((previous) => ({
      ...previous,
      appointments: previous.appointments.map((item) =>
        item.id === id
          ? { ...item, status: "cancelled" }
          : item,
      ),
    }));

    toast.success("Appointment cancelled", {
      description: DEMO_NOTE,
    });

    return true;
  };

  const removeSavedDoctor = (id: string) => {
    setData((previous) => ({
      ...previous,
      savedDoctors: previous.savedDoctors.filter(
        (doctor) => doctor.id !== id,
      ),
    }));

    toast.success("Specialist removed from saved list", {
      description: DEMO_NOTE,
    });
  };

  const saveDoctor = (doctor: SavedDoctor) => {
    const alreadySaved = data.savedDoctors.some(
      (item) => item.id === doctor.id,
    );

    if (alreadySaved) {
      toast.info("This specialist is already saved.");
      return;
    }

    setData((previous) => ({
      ...previous,
      savedDoctors: [...previous.savedDoctors, doctor],
    }));

    toast.success("Specialist saved successfully", {
      description: DEMO_NOTE,
    });
  };

  const resetDemoData = () => {
    setData(structuredClone(mockPatientData));

    toast.success("Patient demo data reset", {
      description: "Your original mock data has been restored.",
    });
  };

  const value: PatientDashboardContextValue = {
    ...data,
    cancelAppointment,
    removeSavedDoctor,
    saveDoctor,
    resetDemoData,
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
