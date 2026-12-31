"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api-fetch";
import { cancelMyAppointment, getMyAppointments, type AppointmentDto } from "@/lib/appointment-service";
import { getMyPayments, type PaymentDto } from "@/lib/payment-service";
import type { PatientAppointment, PatientDashboardData, PatientInfo, SavedDoctor } from "../types/patient-dashboard.types";

interface PatientDashboardContextValue extends PatientDashboardData {
  loading: boolean;
  error: string | null;
  refreshDashboard: () => Promise<void>;
  cancelAppointment: (id: string, reason?: string) => Promise<boolean>;
  removeSavedDoctor: (id: string) => Promise<void>;
  saveDoctor: (doctor: SavedDoctor) => Promise<void>;
}

const PatientDashboardContext = createContext<PatientDashboardContextValue | null>(null);

const EMPTY_PATIENT: PatientInfo = { id: "", fullName: "", email: "", phone: "", image: "" };
const EMPTY_DASHBOARD: PatientDashboardData = { patient: EMPTY_PATIENT, appointments: [], payments: [], savedDoctors: [] };

type ApiRecord = Record<string, unknown>;
function isRecord(value: unknown): value is ApiRecord { return typeof value === "object" && value !== null && !Array.isArray(value); }
function getString(...values: unknown[]): string { const value = values.find((item) => typeof item === "string" && item.trim().length > 0); return typeof value === "string" ? value : ""; }
function getNumber(...values: unknown[]): number { const value = values.find((item) => typeof item === "number" && Number.isFinite(item)); return typeof value === "number" ? value : 0; }
function unwrapData(value: unknown): unknown { let result = value; while (isRecord(result) && "data" in result && result.data !== undefined) { result = result.data; } return result; }
function getApiArray(response: unknown, property: string): unknown[] { if (isRecord(response) && Array.isArray(response[property])) return response[property]; const data = unwrapData(response); if (Array.isArray(data)) return data; if (isRecord(data) && Array.isArray(data[property])) return data[property]; return []; }
function getErrorMessage(error: unknown): string { return error instanceof Error ? error.message : "Something went wrong. Please try again."; }

function mapPatientProfile(value: unknown): PatientInfo {
  const profile = isRecord(unwrapData(value)) ? (unwrapData(value) as ApiRecord) : {};
  return { id: getString(profile.id, profile._id), fullName: getString(profile.name, profile.fullName), email: getString(profile.email), phone: getString(profile.phone), image: getString(profile.image, profile.imageUrl) };
}

function mapSavedDoctor(value: unknown): SavedDoctor {
  const item = isRecord(value) ? value : {};
  const doctor = isRecord(item.doctor) ? item.doctor : {};
  const source = Object.keys(doctor).length > 0 ? doctor : item;
  return {
    id: getString(item.doctorId, source.id, source._id, item.id, item._id),
    name: getString(source.fullName, source.name),
    image: getString(source.profileImage, source.image, source.imageUrl),
    specialty: getString(source.specialization, source.specialty),
    experience: getNumber(source.experienceYears, source.experience),
    consultationFee: getNumber(source.consultationFee, source.fee),
    rating: getNumber(source.rating),
    location: getString(source.practiceLocation, source.location, source.address, source.city),
  };
}

function mapAppointment(dto: AppointmentDto): PatientAppointment {
  const doctor = dto.doctor;
  const status = dto.status;
  const knownStatus: PatientAppointment["status"] =
    status === "confirmed" ||
    status === "completed" ||
    status === "cancelled" ||
    status === "rejected" ||
    status === "pending"
      ? status
      : "cancelled";
  const fee =
    typeof dto.consultationFee === "number" ? dto.consultationFee : Number(dto.fee || 0);
  return {
    id: dto.id,
    doctorId: dto.doctorId,
    doctorName: doctor?.fullName || doctor?.name || "Specialist",
    doctorImage: doctor?.profileImage || "",
    specialty: doctor?.specialization || "Specialist",
    appointmentDate: dto.appointmentDate || dto.date || "",
    appointmentTime: dto.startTime || dto.appointmentTime || "",
    consultationFee: Number.isFinite(fee) ? fee : 0,
    consultationType: dto.consultationType === "online" ? "online" : "in-person",
    status: knownStatus,
    paymentStatus: dto.paymentStatus || "unpaid",
    reason: dto.reason || undefined,
    rejectionReason: dto.rejectionReason || undefined,
    cancellationReason: dto.cancellationReason || undefined,
  };
}

function mapPayment(dto: PaymentDto) {
  return {
    id: dto.id,
    appointmentId: dto.appointmentId,
    amount: Number(dto.amount || 0),
    currency: dto.currency || "BDT",
    status: dto.status,
    transactionId: dto.transactionId || "",
    paymentDate: dto.paidAt || dto.createdAt || "",
    paymentMethod: dto.provider === "sslcommerz" ? "SSLCommerz" : (dto.provider || "Online"),
    invoiceAvailable: Boolean(dto.invoiceAvailable && dto.invoice),
    doctorName: dto.doctor?.fullName || "Specialist",
    specialty: dto.doctor?.specialization || "Consultation",
    paidAt: dto.paidAt || null,
  };
}

export function PatientDashboardProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PatientDashboardData>(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const [profileResult, appointmentsResult, savedDoctorsResult, paymentsResult] = await Promise.allSettled([
      apiFetch<unknown>("/users/me", { auth: true }),
      getMyAppointments(),
      apiFetch<unknown>("/users/me/saved-doctors", { auth: true }),
      getMyPayments(),
    ]);

    const errors: string[] = [];
    const nextData: PatientDashboardData = { patient: EMPTY_PATIENT, appointments: [], payments: [], savedDoctors: [] };

    if (profileResult.status === "fulfilled") nextData.patient = mapPatientProfile(profileResult.value);
    else errors.push(`Profile: ${getErrorMessage(profileResult.reason)}`);

    if (appointmentsResult.status === "fulfilled") nextData.appointments = appointmentsResult.value.map(mapAppointment);
    else errors.push(`Appointments: ${getErrorMessage(appointmentsResult.reason)}`);

    if (savedDoctorsResult.status === "fulfilled") nextData.savedDoctors = getApiArray(savedDoctorsResult.value, "savedDoctors").map(mapSavedDoctor);
    else errors.push(`Saved specialists: ${getErrorMessage(savedDoctorsResult.reason)}`);

    if (paymentsResult.status === "fulfilled") nextData.payments = paymentsResult.value.map(mapPayment);
    else errors.push(`Payments: ${getErrorMessage(paymentsResult.reason)}`);

    setData(nextData);
    setError(errors.length > 0 ? errors.join(" | ") : null);
    return errors;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try { const errors = await loadDashboard(); if (active && errors.length > 0) toast.error("Some dashboard information could not be loaded."); }
      catch (err) { if (active) setError(getErrorMessage(err)); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [loadDashboard]);

  const refreshDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const errors = await loadDashboard();
      if (errors.length > 0) toast.error("Some dashboard information could not be refreshed.");
      else toast.success("Dashboard refreshed.");
    } catch (err) { const message = getErrorMessage(err); setError(message); toast.error(message); }
    finally { setLoading(false); }
  }, [loadDashboard]);

  const cancelAppointment = useCallback(async (id: string, reason?: string) => {
    try {
      await cancelMyAppointment(id, reason);
      toast.success("Appointment cancelled.");
      await loadDashboard();
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  }, [loadDashboard]);

  const removeSavedDoctor = useCallback(async (id: string): Promise<void> => {
    try {
      const response = await apiFetch<unknown>(`/users/me/saved-doctors/${encodeURIComponent(id)}`, { method: "DELETE", auth: true });
      const savedDoctors = getApiArray(response, "savedDoctors").map(mapSavedDoctor);
      setData((previous) => ({ ...previous, savedDoctors }));
      toast.success("Specialist removed from saved list.");
    } catch (err) { toast.error(getErrorMessage(err)); }
  }, []);

  const saveDoctor = useCallback(async (doctor: SavedDoctor): Promise<void> => {
    if (!doctor.id) { toast.error("Invalid specialist."); return; }
    if (data.savedDoctors.some((item) => item.id === doctor.id)) { toast.info("This specialist is already saved."); return; }
    try {
      const response = await apiFetch<unknown>(`/users/me/saved-doctors/${encodeURIComponent(doctor.id)}`, { method: "PUT", auth: true });
      const savedDoctors = getApiArray(response, "savedDoctors").map(mapSavedDoctor);
      setData((previous) => ({ ...previous, savedDoctors }));
      toast.success("Specialist saved successfully.");
    } catch (err) { toast.error(getErrorMessage(err)); }
  }, [data.savedDoctors]);

  return (
    <PatientDashboardContext.Provider value={{ ...data, loading, error, refreshDashboard, cancelAppointment, removeSavedDoctor, saveDoctor }}>
      {children}
    </PatientDashboardContext.Provider>
  );
}

export function usePatientDashboard() {
  const context = useContext(PatientDashboardContext);
  if (!context) throw new Error("usePatientDashboard must be used inside PatientDashboardProvider");
  return context;
}


