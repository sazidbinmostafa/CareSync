"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  CalendarDays,
  Check,
  Eye,
  Filter,
  Search,
  Video,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AppointmentStatus } from "@/types/dashboard";
import { cn } from "@/lib/utils";
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { filterAppointments } from "@/features/dashboards/services/dashboard-service";
import { AppointmentStatusBadge } from "@/features/dashboards/components/status-badge";
import { DashboardPageHeader } from "@/features/dashboards/components/page-header";
import { AppointmentDetailsSheet } from "@/features/dashboards/components/appointment-details-sheet";
import {
  formatCurrency,
  formatDateLabel,
  formatTimeRange,
} from "@/features/dashboards/utils/date-time";

const STATUS_TABS: { value: AppointmentStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
];

function isAppointmentStatus(value: string | null): value is AppointmentStatus {
  return (
    value === "pending" ||
    value === "confirmed" ||
    value === "completed" ||
    value === "rejected" ||
    value === "cancelled" ||
    value === "expired"
  );
}

function formatPaymentStatus(value?: string) {
  if (!value) return "Unpaid";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppointmentsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { todayKey, appointments, loading, error, refreshDashboard, changeAppointmentStatus } = useDoctorDashboard();

  const statusParam = searchParams.get("status");
  const status: AppointmentStatus | "all" = isAppointmentStatus(statusParam)
    ? statusParam
    : searchParams.get("tab") === "queue"
      ? "pending"
      : "all";

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsReject, setDetailsReject] = useState(false);

  const setStatusFilter = (nextStatus: AppointmentStatus | "all") => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextStatus === "all") params.delete("status");
    else params.set("status", nextStatus);
    params.delete("tab");
    const query = params.toString();
    router.replace(
      query ? `/dashboard/operator/appointments?${query}` : "/dashboard/operator/appointments",
      { scroll: false },
    );
  };

  const filtered = useMemo(
    () => filterAppointments(appointments, { search, status, date }),
    [appointments, search, status, date],
  );

  const counts = useMemo(() => {
    const base: Record<AppointmentStatus | "all", number> = {
      all: appointments.length,
      pending: 0,
      confirmed: 0,
      completed: 0,
      rejected: 0,
      cancelled: 0,
      expired: 0,
    };
    for (const apt of appointments) base[apt.status] += 1;
    return base;
  }, [appointments]);

  const clearFilters = () => {
    setSearch("");
    setDate("");
    setStatusFilter("all");
  };

  const openDetails = (id: string, reject = false) => {
    setDetailsId(id);
    setDetailsReject(reject);
    setDetailsOpen(true);
  };

  const renderActions = (apt: { id: string; status: AppointmentStatus; paymentStatus?: string }) => (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {apt.status === "pending" ? (
        <>
          <Button
            type="button"
            size="sm"
            onClick={() => void changeAppointmentStatus(apt.id, "confirmed")}
            className="h-8 rounded-lg bg-[#0875F9] px-3 text-xs font-semibold text-white hover:bg-[#0666dd]"
          >
            <Check className="mr-1 size-3.5" />
            Accept
          </Button>
          {apt.paymentStatus !== "paid" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => openDetails(apt.id, true)}
            aria-label="Reject appointment request"
            className="h-8 rounded-lg border-rose-500/25 px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
          >
            <X className="size-3.5" />
            <span className="sr-only">Reject</span>
          </Button>
          ) : null}
        </>
      ) : null}
      {apt.status === "confirmed" ? (
        <Button
          type="button"
          size="sm"
          onClick={() => void changeAppointmentStatus(apt.id, "completed")}
          className="h-8 rounded-lg bg-[#08BFAF] px-3 text-xs font-semibold text-white hover:opacity-90"
        >
          <Check className="mr-1 size-3.5" />
          Complete
        </Button>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => openDetails(apt.id)}
        className="h-8 rounded-lg border-line bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-accent-soft"
      >
        <Eye className="size-3.5" />
        <span className="sr-only">Details</span>
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Appointments"
        title="Appointment Management"
        description="Review patient requests, confirm or decline bookings, and mark consultations as completed."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground">
            <CalendarDays className="size-3.5 text-brand" />
            Today: {todayKey}
          </span>
        }
      />

      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => {
              const active = status === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition",
                    active
                      ? "bg-[#0875F9] text-white shadow-sm"
                      : "border border-line bg-surface/50 text-ink-body hover:border-line-brand hover:text-foreground",
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      active ? "bg-white/20 text-white" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {counts[tab.value]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient name, email, phone, or reason..."
                aria-label="Search appointments"
                className="h-11 rounded-xl border-line bg-background/70 pl-10 pr-9 text-sm"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2.5">
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Filter appointments by date"
                className="h-11 w-44 rounded-xl border-line bg-background/70 text-sm"
              />
              {search || date || status !== "all" ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className="h-11 rounded-xl border-line-brand px-4 text-xs font-semibold text-brand hover:bg-brand-soft"
                >
                  <Filter className="mr-1.5 size-3.5" />
                  Reset
                </Button>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <p className="text-sm font-semibold text-foreground">
            {filtered.length} appointment{filtered.length === 1 ? "" : "s"}
          </p>
          <p className="text-xs text-muted-foreground">Updates are saved to CareSync</p>
        </div>

        {error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-rose-500/10 px-6 py-4 text-sm text-rose-700 dark:text-rose-200">
            <span>{error}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={loading}
              onClick={() => void refreshDashboard().catch(() => undefined)}
              className="rounded-xl"
            >
              Retry
            </Button>
          </div>
        ) : null}

        {loading && appointments.length === 0 ? (
          <div className="space-y-3 p-6" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-semibold text-foreground">No matching appointments</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try adjusting your search term, status tab, or selected date.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="mt-5 h-10 rounded-xl border-line-brand px-5 text-xs font-semibold text-brand hover:bg-brand-soft"
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-line bg-surface/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3.5">Patient</th>
                    <th className="px-4 py-3.5">Date &amp; Time</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Fee</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((apt) => (
                    <tr key={apt.id} className="transition hover:bg-accent-soft/40">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-xs font-bold text-brand">
                            {getInitials(apt.patientName)}
                          </span>
                          <div>
                            <button
                              type="button"
                              onClick={() => openDetails(apt.id)}
                              className="text-left font-semibold text-foreground hover:text-brand"
                            >
                              {apt.patientName}
                            </button>
                            <p className="mt-0.5 text-xs text-muted-foreground">{apt.patientEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">
                          {apt.date === todayKey ? "Today" : formatDateLabel(apt.date)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatTimeRange(apt.startTime, apt.endTime)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-body">
                          {apt.consultationType === "Online" ? (
                            <Video className="size-3.5 text-brand-teal" />
                          ) : (
                            <Building2 className="size-3.5 text-brand" />
                          )}
                          {apt.consultationType}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-bold text-[#09265C] dark:text-foreground">
                        {formatCurrency(apt.fee)}
                        <span className="mt-1 block text-[11px] font-normal text-muted-foreground">
                          Payment: {formatPaymentStatus(apt.paymentStatus)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <AppointmentStatusBadge status={apt.status} />
                      </td>
                      <td className="px-6 py-4">{renderActions(apt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="divide-y divide-line lg:hidden">
              {filtered.map((apt) => (
                <div key={apt.id} className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-xs font-bold text-brand">
                        {getInitials(apt.patientName)}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{apt.patientName}</p>
                        <p className="text-xs text-muted-foreground">
                          {apt.consultationType} • Payment: {formatPaymentStatus(apt.paymentStatus)}
                        </p>
                      </div>
                    </div>
                    <AppointmentStatusBadge status={apt.status} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface/60 px-3.5 py-2.5 text-xs">
                    <span className="text-muted-foreground">
                      {apt.date === todayKey ? "Today" : formatDateLabel(apt.date)} •{" "}
                      {formatTimeRange(apt.startTime, apt.endTime)}
                    </span>
                    <span className="font-bold text-foreground">{formatCurrency(apt.fee)}</span>
                  </div>
                  {renderActions(apt)}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <AppointmentDetailsSheet
        appointmentId={detailsId}
        open={detailsOpen}
        initialRejectMode={detailsReject}
        onOpenChange={(open) => {
          setDetailsOpen(open);
          if (!open) setDetailsReject(false);
        }}
      />
    </div>
  );
}



