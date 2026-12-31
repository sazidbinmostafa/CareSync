"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminService } from "@/lib/admin-service";
import type { AppointmentDto, PaginationDto } from "@/lib/appointment-service";

function statusClass(status: string) {
  if (status === "confirmed" || status === "completed")
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (status === "pending")
    return "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  return "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300";
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [pagination, setPagination] = useState<PaginationDto | null>(null);
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const t = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      adminService
        .listAppointments({
          status: status === "all" ? undefined : status,
          paymentStatus: paymentStatus === "all" ? undefined : paymentStatus,
          date: date || undefined,
          page,
          limit: 15,
        })
        .then((res) => {
          if (!active) return;
          setAppointments(res.appointments);
          setPagination(res.pagination);
        })
        .catch((e) => {
          if (active) setError(e instanceof Error ? e.message : "Failed to load appointments.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [status, paymentStatus, date, page]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          Appointment Oversight
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          View platform-wide appointments filtered by status, payment state, or date.
        </p>
      </div>

      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
        <CardContent className="grid gap-3 p-5 sm:grid-cols-3">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-background px-3 text-sm"
          >
            <option value="all">All appointment statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-background px-3 text-sm"
          >
            <option value="all">All payment statuses</option>
            <option value="unpaid">Unpaid</option>
            <option value="initiated">Initiated</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <Input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border-line"
          />
        </CardContent>
      </Card>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <Card className="overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No appointments match these filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-line bg-surface/60 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-4 py-3.5">Doctor</th>
                  <th className="px-4 py-3.5">Schedule</th>
                  <th className="px-4 py-3.5">Fee</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {appointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-surface/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{apt.patient?.name || "Patient"}</p>
                      <p className="text-xs text-muted-foreground">{apt.patient?.email || "—"}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-ink">
                        {apt.doctor?.fullName || apt.doctor?.name || "Doctor"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {apt.doctor?.specialization || apt.doctor?.department || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <p className="font-medium text-ink">{apt.appointmentDate || apt.date || "—"}</p>
                      <p>{apt.startTime || "—"}</p>
                    </td>
                    <td className="px-4 py-4 font-semibold text-ink">
                      BDT {Number(apt.consultationFee ?? apt.fee ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline" className={`capitalize ${statusClass(apt.status)}`}>
                        {apt.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="outline" className="capitalize">
                        {apt.paymentStatus || "unpaid"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasPrevPage}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="mr-1 size-4" /> Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
