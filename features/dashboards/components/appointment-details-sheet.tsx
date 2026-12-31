"use client";

import { useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  FileText,
  Mail,
  Phone,
  ReceiptText,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Appointment } from "@/types/dashboard";
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { AppointmentStatusBadge } from "@/features/dashboards/components/status-badge";
import { canTransitionStatus } from "@/features/dashboards/services/dashboard-service";
import {
  formatCurrency,
  formatDateLabel,
  formatTimeRange,
} from "@/features/dashboards/utils/date-time";

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "PT";
}

function formatTimestamp(value?: string) {
  if (!value) return "Request timestamp unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Request timestamp unavailable";
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function AppointmentDetailsBody({
  appointment,
  initialRejectMode,
  onClose,
}: {
  appointment: Appointment;
  initialRejectMode: boolean;
  onClose: () => void;
}) {
  const { changeAppointmentStatus } = useDoctorDashboard();
  const [rejectMode, setRejectMode] = useState(initialRejectMode);
  const [rejectReason, setRejectReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isPaid = appointment.paymentStatus === "paid";
  const canReject =
    canTransitionStatus(appointment.status, "rejected") && !isPaid;

  const runTransition = async (nextStatus: "confirmed" | "completed" | "rejected") => {
    setSubmitting(true);
    try {
      const result = await changeAppointmentStatus(
        appointment.id,
        nextStatus,
        rejectReason.trim() || undefined,
      );
      if (result.ok) {
        setRejectMode(false);
        setRejectReason("");
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="rounded-2xl border border-line bg-surface/40 p-5">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-base font-bold text-brand">
            {getInitials(appointment.patientName)}
          </div>
          <div>
            <p className="text-base font-semibold text-foreground">{appointment.patientName}</p>
            <p className="text-xs text-muted-foreground">{appointment.consultationType} consultation</p>
          </div>
        </div>

        <div className="mt-5 space-y-3 text-sm text-ink-body">
          {appointment.patientEmail ? (
            <p className="flex items-center gap-3">
              <Mail className="size-4 shrink-0 text-brand" />
              <span className="break-all">{appointment.patientEmail}</span>
            </p>
          ) : null}
          {appointment.patientPhone ? (
            <p className="flex items-center gap-3">
              <Phone className="size-4 shrink-0 text-brand" />
              {appointment.patientPhone}
            </p>
          ) : null}
          <p className="flex items-center gap-3">
            <UserRound className="size-4 shrink-0 text-brand" />
            Requested {formatTimestamp(appointment.createdAt)}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line p-4">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <CalendarDays className="size-3.5 text-brand" /> Date
          </p>
          <p className="mt-2 text-sm font-semibold text-foreground">
            {appointment.date ? formatDateLabel(appointment.date) : "Date unavailable"}
          </p>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Clock3 className="size-3.5 text-brand-teal" /> Time slot
          </p>
          <p className="mt-2 text-sm font-semibold text-foreground">
            {appointment.startTime
              ? formatTimeRange(appointment.startTime, appointment.endTime)
              : "Time unavailable"}
          </p>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <ReceiptText className="size-3.5 text-brand" /> Consultation fee
          </p>
          <p className="mt-2 text-lg font-bold text-[#09265C] dark:text-foreground">
            {formatCurrency(appointment.fee)}
          </p>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <CreditCard className="size-3.5 text-brand-teal" /> Payment status
          </p>
          <p className="mt-2 text-sm font-semibold capitalize text-foreground">
            {appointment.paymentStatus || "unpaid"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-line p-5">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <FileText className="size-3.5 text-brand" /> Reason for visit
        </p>
        <p className="mt-2 text-sm leading-7 text-foreground">
          {appointment.reason || "No reason provided"}
        </p>
        {appointment.notes ? (
          <>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Patient notes
            </p>
            <p className="mt-1 text-sm leading-7 text-ink-body">{appointment.notes}</p>
          </>
        ) : null}
        {appointment.status === "rejected" && appointment.rejectionReason ? (
          <>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-rose-500">
              Rejection reason
            </p>
            <p className="mt-1 text-sm leading-7 text-ink-body">{appointment.rejectionReason}</p>
          </>
        ) : null}
        {appointment.status === "cancelled" && appointment.cancellationReason ? (
          <>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-rose-500">
              Cancellation reason
            </p>
            <p className="mt-1 text-sm leading-7 text-ink-body">{appointment.cancellationReason}</p>
          </>
        ) : null}
      </div>

      {isPaid && appointment.status === "pending" ? (
        <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-6 text-amber-800 dark:text-amber-200">
          This appointment has a verified paid payment record and cannot be rejected online.
        </p>
      ) : null}

      {canTransitionStatus(appointment.status, "confirmed") ||
      canReject ||
      canTransitionStatus(appointment.status, "completed") ? (
        <div className="rounded-2xl border border-line-brand/70 bg-brand-soft/30 p-5">
          <p className="text-sm font-semibold text-foreground">Manage request</p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            Status updates are saved to the server and affect the real appointment. Rejecting releases the booked time slot.
          </p>

          {rejectMode ? (
            <div className="mt-4 space-y-3">
              <label htmlFor="reject-reason" className="text-xs font-medium text-foreground">
                Reason for patient (optional)
              </label>
              <textarea
                id="reject-reason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Unavailable at this time, please choose another slot"
                className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  disabled={submitting}
                  onClick={() => void runTransition("rejected")}
                  className="h-10 rounded-xl px-4 font-semibold"
                >
                  {submitting ? "Saving..." : "Confirm Rejection"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => setRejectMode(false)}
                  className="h-10 rounded-xl px-4 font-semibold"
                >
                  Back
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {canTransitionStatus(appointment.status, "confirmed") ? (
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => void runTransition("confirmed")}
                  className="h-10 rounded-xl bg-[#0875F9] px-4 font-semibold text-white hover:bg-[#0666dd]"
                >
                  <Check className="mr-1.5 size-4" />
                  Accept Request
                </Button>
              ) : null}
              {canReject ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => setRejectMode(true)}
                  className="h-10 rounded-xl border-rose-500/30 px-4 font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                >
                  <X className="mr-1.5 size-4" />
                  Reject
                </Button>
              ) : null}
              {canTransitionStatus(appointment.status, "completed") ? (
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => void runTransition("completed")}
                  className="h-10 rounded-xl bg-[#08BFAF] px-4 font-semibold text-white hover:opacity-90"
                >
                  <Check className="mr-1.5 size-4" />
                  Mark Completed
                </Button>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function AppointmentDetailsSheet({
  appointmentId,
  open,
  onOpenChange,
  initialRejectMode = false,
}: {
  appointmentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialRejectMode?: boolean;
}) {
  const { appointments } = useDoctorDashboard();
  const appointment = appointments.find((item) => item.id === appointmentId) ?? null;

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-l border-line bg-card p-0 sm:max-w-lg">
        {appointment ? (
          <>
            <SheetHeader className="border-b border-line bg-surface/50 p-6 text-left">
              <div className="flex items-center justify-between gap-3 pr-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                  Appointment details
                </p>
                <AppointmentStatusBadge status={appointment.status} />
              </div>
              <SheetTitle className="mt-3 text-2xl font-bold text-[#09265C] dark:text-foreground">
                {appointment.patientName}
              </SheetTitle>
              <SheetDescription className="text-sm text-muted-foreground">
                Reference <span className="font-mono font-semibold text-foreground">{appointment.id.slice(-10)}</span> •{" "}
                {appointment.consultationType} consultation
              </SheetDescription>
            </SheetHeader>

            <AppointmentDetailsBody
              key={`${appointment.id}-${open ? "open" : "closed"}-${initialRejectMode ? "reject" : "view"}`}
              appointment={appointment}
              initialRejectMode={initialRejectMode}
              onClose={() => onOpenChange(false)}
            />
          </>
        ) : (
          <div className="p-6">
            <SheetHeader className="p-0">
              <SheetTitle>Appointment not found</SheetTitle>
              <SheetDescription>Select a valid appointment to view its details.</SheetDescription>
            </SheetHeader>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
