"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock3, Search, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePatientDashboard } from "@/features/dashboards/patient/context/patient-dashboard-context";

function formatDate(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function statusClass(status: string) {
  if (status === "confirmed" || status === "completed") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (status === "pending") return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (status === "cancelled" || status === "rejected") return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  return "border-line bg-muted text-muted-foreground";
}

export default function PatientAppointmentsPage() {
  const { appointments, loading, error, cancelAppointment, refreshDashboard } = usePatientDashboard();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return [...appointments]
      .filter((a) => (status === "all" ? true : a.status === status))
      .filter((a) => !query || [a.doctorName, a.specialty, a.status, a.appointmentDate].some((v) => String(v).toLowerCase().includes(query)))
      .sort((a, b) => String(b.appointmentDate).localeCompare(String(a.appointmentDate)));
  }, [appointments, q, status]);

  return (
    <div>
      <div className="space-y-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Patient Dashboard</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">My Appointments</h1>
            <p className="mt-2 text-sm text-muted-foreground">Track bookings, statuses, and cancel eligible pending/confirmed appointments.</p>
          </div>
          <Button variant="outline" className="rounded-xl border-line" onClick={() => void refreshDashboard()}>Refresh</Button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctor, specialty, date..." className="h-11 rounded-xl border-line pl-9" /></div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-xl border border-line bg-background px-3 text-sm">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {error ? <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div> : null}
        {loading ? <div className="mt-6 space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-card" />)}</div> : null}

        {!loading && filtered.length === 0 ? (
          <Card className="mt-6 rounded-2xl border-dashed border-line-brand bg-surface py-0"><CardContent className="p-10 text-center"><CalendarDays className="mx-auto size-8 text-muted-foreground/60" /><p className="mt-3 font-semibold text-ink">No appointments found</p><p className="mt-1 text-sm text-muted-foreground">Book a specialist to create your first real appointment.</p><Button nativeButton={false} render={<Link href="/doctors" />} className="mt-5 rounded-xl bg-brand text-white hover:bg-brand-hover">Find specialists</Button></CardContent></Card>
        ) : null}

        <div className="mt-6 space-y-4">
          {filtered.map((appointment) => {
            const canCancel = appointment.status === "pending" || appointment.status === "confirmed";
            return (
              <Card key={appointment.id} className="rounded-2xl border-line bg-card py-0 shadow-sm">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold text-ink">{appointment.doctorName || "Specialist"}</p>
                      <Badge variant="outline" className={`rounded-full capitalize ${statusClass(appointment.status)}`}>{appointment.status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{appointment.specialty || "Consultation"}{appointment.consultationType ? ` • ${appointment.consultationType}` : ""}</p>
                    {appointment.cancellationReason ? <p className="mt-2 text-xs text-rose-600 dark:text-rose-300">Cancellation reason: {appointment.cancellationReason}</p> : null}
                    {appointment.rejectionReason ? <p className="mt-2 text-xs text-rose-600 dark:text-rose-300">Decline reason: {appointment.rejectionReason}</p> : null}
                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-brand" />{formatDate(appointment.appointmentDate)}</span>
                      <span className="inline-flex items-center gap-1.5"><Clock3 className="size-4 text-brand-teal" />{appointment.appointmentTime || "Time not set"}</span>
                      <span className="font-medium text-ink">BDT {Number(appointment.consultationFee || 0).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {appointment.doctorId ? <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(appointment.doctorId)}`} />} variant="outline" className="rounded-xl border-line">Doctor profile</Button> : null}
                    {canCancel ? (
                      <Button variant="outline" className="rounded-xl border-rose-500/30 text-rose-600 hover:bg-rose-500/10" disabled={busyId === appointment.id} onClick={async () => { setBusyId(appointment.id); await cancelAppointment(appointment.id); setBusyId(null); }}>
                        <XCircle className="mr-2 size-4" />{busyId === appointment.id ? "Cancelling..." : "Cancel"}
                      </Button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
