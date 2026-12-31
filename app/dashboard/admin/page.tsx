"use client";

import { useEffect, useState } from "react";
import { Building2, CalendarClock, CreditCard, ShieldCheck, Stethoscope, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api-fetch";

type AdminOverview = {
  totalUsers: number; totalAdmins: number; totalOperators: number; totalPatients: number; blockedUsers: number;
  totalAppointments: number; pendingAppointments: number; confirmedAppointments: number; completedAppointments: number; cancelledAppointments: number; rejectedAppointments: number;
  totalRevenue: number; totalPayments: number; paidPayments: number; totalDepartments: number; activeDepartments: number; totalDoctors: number; approvedDoctors: number; pendingDoctors: number;
};

type IconComponent = React.ComponentType<{ className?: string }>;

function Stat({ label, value, icon: Icon }: { label: string; value: string | number; icon: IconComponent }) {
  return (
    <Card className="rounded-2xl border-line bg-card py-0 shadow-sm"><CardContent className="p-5"><div className="flex items-center justify-between gap-4"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-bold text-ink">{value}</p></div><div className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" /></div></div></CardContent></Card>
  );
}

type AdminAnalyticsResponse = {
  data?: {
    users?: { total?: number; admins?: number; operators?: number; patients?: number; blocked?: number };
    appointments?: { total?: number; pending?: number; confirmed?: number; completed?: number; cancelled?: number; rejected?: number };
    payments?: { totalRevenue?: number; total?: number; paid?: number };
    departments?: { total?: number; active?: number };
    doctors?: { total?: number; approved?: number; pending?: number };
  };
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<AdminAnalyticsResponse>("/analytics/admin", { auth: true });
        const d = res?.data;
        if (active) setData({
          totalUsers: Number(d?.users?.total ?? 0),
          totalAdmins: Number(d?.users?.admins ?? 0),
          totalOperators: Number(d?.users?.operators ?? 0),
          totalPatients: Number(d?.users?.patients ?? 0),
          blockedUsers: Number(d?.users?.blocked ?? 0),
          totalAppointments: Number(d?.appointments?.total ?? 0),
          pendingAppointments: Number(d?.appointments?.pending ?? 0),
          confirmedAppointments: Number(d?.appointments?.confirmed ?? 0),
          completedAppointments: Number(d?.appointments?.completed ?? 0),
          cancelledAppointments: Number(d?.appointments?.cancelled ?? 0),
          rejectedAppointments: Number(d?.appointments?.rejected ?? 0),
          totalRevenue: Number(d?.payments?.totalRevenue ?? 0),
          totalPayments: Number(d?.payments?.total ?? 0),
          paidPayments: Number(d?.payments?.paid ?? 0),
          totalDepartments: Number(d?.departments?.total ?? 0),
          activeDepartments: Number(d?.departments?.active ?? 0),
          totalDoctors: Number(d?.doctors?.total ?? 0),
          approvedDoctors: Number(d?.doctors?.approved ?? 0),
          pendingDoctors: Number(d?.doctors?.pending ?? 0),
        });
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Failed to load admin analytics."); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-5 py-10 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin Dashboard</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">Platform overview</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Live metrics from the CareSync database. Revenue includes only verified paid payments.</p>
        </div>

        {loading ? <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-card" />)}</div> : null}
        {error ? <div className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">{error}</div> : null}

        {data ? (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Total users" value={data.totalUsers} icon={Users} />
              <Stat label="Verified doctors" value={`${data.approvedDoctors}/${data.totalDoctors}`} icon={Stethoscope} />
              <Stat label="Appointments" value={data.totalAppointments} icon={CalendarClock} />
              <Stat label="Verified revenue (BDT)" value={data.totalRevenue.toLocaleString()} icon={CreditCard} />
              <Stat label="Patients / Operators / Admins" value={`${data.totalPatients} / ${data.totalOperators} / ${data.totalAdmins}`} icon={ShieldCheck} />
              <Stat label="Pending doctor approvals" value={data.pendingDoctors} icon={Stethoscope} />
              <Stat label="Active departments" value={`${data.activeDepartments}/${data.totalDepartments}`} icon={Building2} />
              <Stat label="Paid payments" value={`${data.paidPayments}/${data.totalPayments}`} icon={CreditCard} />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Card className="rounded-2xl border-line bg-card py-0 shadow-sm"><CardContent className="p-6"><h2 className="text-lg font-semibold text-ink">Appointment status</h2><div className="mt-4 space-y-3 text-sm">{[
                ["Pending", data.pendingAppointments],["Confirmed", data.confirmedAppointments],["Completed", data.completedAppointments],["Cancelled", data.cancelledAppointments],["Rejected", data.rejectedAppointments],
              ].map(([label, value]) => (<div key={String(label)} className="flex items-center justify-between border-b border-line/60 pb-2 last:border-0 last:pb-0"><span className="text-muted-foreground">{label}</span><span className="font-semibold text-ink">{value as number}</span></div>))}</div></CardContent></Card>
              <Card className="rounded-2xl border-line bg-card py-0 shadow-sm"><CardContent className="p-6"><h2 className="text-lg font-semibold text-ink">Admin actions</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">Use the API-backed admin endpoints for management. Full admin management UI can be expanded from this overview.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                {[
                  ["/dashboard/admin/users","Manage users","Roles, blocking, status"],
                  ["/dashboard/admin/doctors","Verify doctors","Approve/reject/suspend"],
                  ["/dashboard/admin/departments","Departments","Create and manage specialties"],
                  ["/dashboard/admin/appointments","Appointments","Platform-wide appointments"],
                ].map(([href,title,desc]) => (<a key={String(href)} href={String(href)} className="rounded-xl border border-line bg-surface p-4 transition hover:border-line-brand hover:bg-brand-soft/30"><p className="font-semibold text-ink">{title}</p><p className="mt-1 text-muted-foreground">{desc}</p></a>))}
              </div></CardContent></Card>
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}
