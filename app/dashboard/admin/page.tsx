"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Building2,
  CalendarClock,
  CreditCard,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminService, type AdminAnalytics } from "@/lib/admin-service";

type IconComponent = React.ComponentType<{ className?: string }>;

function Stat({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: IconComponent;
}) {
  return (
    <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
            {sub ? <p className="mt-1 text-xs text-muted-foreground">{sub}</p> : null}
          </div>
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getAnalytics();
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load admin analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminService
      .getAnalytics()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Failed to load admin analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = data?.appointmentStatusCounts ?? {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
            Admin Overview
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
            Platform control center
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Live metrics aggregated from MongoDB. Revenue includes only server-verified paid
            transactions.
          </p>
        </div>
        <Button variant="outline" className="rounded-xl border-line" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Total users"
              value={data.totalRegisteredUsers}
              sub={`${data.blockedUsers} blocked`}
              icon={Users}
            />
            <Stat
              label="Verified doctors"
              value={`${data.totalApprovedDoctors} / ${data.totalDoctors}`}
              sub={`${data.pendingDoctors} pending approval`}
              icon={Stethoscope}
            />
            <Stat
              label="Appointments"
              value={data.totalAppointments}
              sub={`${data.totalActiveAppointments} active`}
              icon={CalendarClock}
            />
            <Stat
              label="Verified revenue (BDT)"
              value={Number(data.grossPaidRevenue || 0).toLocaleString()}
              sub={`${data.paymentTransactionStats?.paidTransactions ?? 0} paid transactions`}
              icon={CreditCard}
            />
            <Stat
              label="Users by role"
              value={`${data.usersByRole?.patient ?? 0} / ${data.usersByRole?.operator ?? 0} / ${data.usersByRole?.admin ?? 0}`}
              sub="Patients / Doctors / Admins"
              icon={ShieldCheck}
            />
            <Stat
              label="Pending doctors"
              value={data.pendingDoctors}
              sub="Awaiting review"
              icon={Stethoscope}
            />
            <Stat
              label="Active departments"
              value={`${data.activeDepartments ?? 0} / ${data.totalDepartments ?? 0}`}
              sub="Visible to patients"
              icon={Building2}
            />
            <Stat
              label="Payment transactions"
              value={data.paymentTransactionStats?.totalTransactions ?? 0}
              sub={`${data.paymentTransactionStats?.pendingTransactions ?? 0} pending • ${data.paymentTransactionStats?.failedTransactions ?? 0} failed`}
              icon={CreditCard}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-ink">Appointment status breakdown</h2>
                <div className="mt-4 space-y-3 text-sm">
                  {[
                    ["Pending", counts.pending ?? data.pendingAppointments ?? 0],
                    ["Confirmed", counts.confirmed ?? 0],
                    ["Completed", counts.completed ?? data.completedAppointments ?? 0],
                    ["Cancelled", counts.cancelled ?? data.cancelledAppointments ?? 0],
                    ["Rejected", counts.rejected ?? 0],
                  ].map(([label, value]) => (
                    <div
                      key={String(label)}
                      className="flex items-center justify-between border-b border-line/60 pb-2 last:border-0 last:pb-0"
                    >
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-semibold text-ink">{value as number}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-ink">Quick management</h2>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  {[
                    ["/dashboard/admin/users", "Manage Users", "Roles & block/unblock"],
                    ["/dashboard/admin/doctors", "Verify Doctors", "Approve, reject, suspend"],
                    ["/dashboard/admin/departments", "Departments", "Create & manage"],
                    ["/dashboard/admin/appointments", "Appointments", "Platform-wide queue"],
                    ["/dashboard/admin/payments", "Payments", "Verified transactions"],
                    ["/dashboard/admin/analytics", "Analytics", "Trends & specialties"],
                  ].map(([href, title, desc]) => (
                    <Link
                      key={href}
                      href={href}
                      className="rounded-xl border border-line bg-surface p-4 transition hover:border-line-brand hover:bg-brand-soft/30"
                    >
                      <p className="font-semibold text-ink">{title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
