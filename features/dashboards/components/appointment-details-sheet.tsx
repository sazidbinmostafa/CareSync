"use client";

import { useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Mail,
  Phone,
  ReceiptText,
  Stethoscope,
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
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { AppointmentStatusBadge } from "@/features/dashboards/components/status-badge";
import { canTransitionStatus } from "@/features/dashboards/services/dashboard-service";
import {
  formatCurrency,
  formatDateLabel,
  formatRelativeDay,
  formatTimeRange,
} from "@/features/dashboards/utils/date-time";

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppointmentDetailsSheet({
  appointmentId,
  open,
  onOpenChange,
}: {
  appointmentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { appointments, changeAppointmentStatus } = useDoctorDashboard();
  const appointment = appointments.find((item) => item.id === appointmentId) ?? null;
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setRejectMode(false);
      setRejectReason("");
    }
    onOpenChange(nextOpen);
  };

  const runTransition = (nextStatus: "confirmed" | "completed" | "rejected") => {
    if (!appointment) return;
    const result = changeAppointmentStatus(appointment.id, nextStatus, rejectReason.trim() || undefined);
    if (result.ok) {
      setRejectMode(false);
      setRejectReason("");
    }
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
                Reference <span className="font-mono font-semibold text-foreground">{appointment.id}</span> •{" "}
                {appointment.consultationType} consultation
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 p-6">
              <div className="rounded-2xl border border-line bg-surface/40 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-base font-bold text-brand">
                    {getInitials(appointment.patientName)}
                  </div>
                  <div>
                    <p className="text-base font-semibold text-foreground">{appointment.patientName}</p>
                    <p className="text-xs text-muted-foreground">{appointment.patientAge} years old</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm text-ink-body">
                  <p className="flex items-center gap-3">
                    <Mail className="size-4 shrink-0 text-brand" />
                    <span className="break-all">{appointment.patientEmail}</span>
                  </p>
                  <p className="flex items-center gap-3">
                    <Phone className="size-4 shrink-0 text-brand" />
                    {appointment.patientPhone}
                  </p>
                  <p className="flex items-center gap-3">
                    <UserRound className="size-4 shrink-0 text-brand" />
                    Requested {formatRelativeDay(appointment.bookedDayOffset).toLowerCase()}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line p-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <CalendarDays className="size-3.5 text-brand" /> Date
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {formatDateLabel(appointment.date)}
                  </p>
                </div>
                <div className="rounded-2xl border border-line p-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Clock3 className="size-3.5 text-brand-teal" /> Time slot
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {formatTimeRange(appointment.startTime, appointment.endTime)}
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
                    <Stethoscope className="size-3.5 text-brand-teal" /> Visit type
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">{appointment.consultationType}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-line p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <FileText className="size-3.5 text-brand" /> Reason for visit
                </p>
                <p className="mt-2 text-sm leading-7 text-foreground">{appointment.reason}</p>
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
              </div>

              {canTransitionStatus(appointment.status, "confirmed") ||
              canTransitionStatus(appointment.status, "rejected") ||
              canTransitionStatus(appointment.status, "completed") ? (
                <div className="rounded-2xl border border-line-brand/70 bg-brand-soft/30 p-5">
                  <p className="text-sm font-semibold text-foreground">Manage request</p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    Demo actions update local state only and are not sent to a server.
                  </p>

                  {rejectMode ? (
                    <div className="mt-4 space-y-3">
                      <label htmlFor="reject-reason" className="text-xs font-medium text-foreground">
                        Reason (optional)
                      </label>
                      <input
                        id="reject-reason"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="e.g. Unavailable at this time, please choose another slot"
                        className="h-10 w-full rounded-xl border border-line bg-background px-3 text-sm text-foreground outline-none focus:border-brand"
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          onClick={() => runTransition("rejected")}
                          className="h-10 rounded-xl px-4 font-semibold"
                        >
                          Confirm Rejection
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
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
                          onClick={() => runTransition("confirmed")}
                          className="h-10 rounded-xl bg-[#0875F9] px-4 font-semibold text-white hover:bg-[#0666dd]"
                        >
                          <Check className="mr-1.5 size-4" />
                          Accept Request
                        </Button>
                      ) : null}
                      {canTransitionStatus(appointment.status, "rejected") ? (
                        <Button
                          type="button"
                          variant="outline"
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
                          onClick={() => runTransition("completed")}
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
