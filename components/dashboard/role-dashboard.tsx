"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "@/lib/auth-client";
import { getDashboardHref, getRoleLabel } from "@/lib/care-data";

const roleDashboards = {
  patient: {
    title: "Patient Dashboard",
    description: "Manage your appointments, consultations, and personal health details in one place.",
    highlights: [
      { icon: CalendarDays, title: "My Appointments", detail: "Upcoming and past consultations" },
      { icon: Stethoscope, title: "Find Care", detail: "Browse verified specialists" },
      { icon: Settings, title: "Profile Settings", detail: "Update your personal information" },
    ],
  },
  operator: {
    title: "Operator Dashboard",
    description: "Coordinate schedules, patient queues, and daily clinic operations.",
    highlights: [
      { icon: ClipboardList, title: "Schedule Queue", detail: "Manage incoming appointments" },
      { icon: Users, title: "Patient Support", detail: "Assist patients and specialists" },
      { icon: CalendarDays, title: "Availability", detail: "Keep doctor slots up to date" },
    ],
  },
  admin: {
    title: "Admin Dashboard",
    description: "Oversee specialists, clinics, and platform activity with full control.",
    highlights: [
      { icon: LayoutDashboard, title: "Platform Overview", detail: "Users, doctors, and bookings" },
      { icon: ShieldCheck, title: "Verification", detail: "Approve specialist accounts" },
      { icon: Users, title: "Role Management", detail: "Manage operators and admins" },
    ],
  },
} as const;

type DashboardRole = keyof typeof roleDashboards;

export function RoleDashboard({ role }: { role: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const dashboardKey = (role in roleDashboards ? role : "patient") as DashboardRole;
  const dashboard = roleDashboards[dashboardKey];
  const tab = searchParams.get("tab");
  const isQueueView = tab === "queue";
  const isListView = tab === "appointments" || isQueueView;

  // UX routing only: the backend remains the source of truth for authorization.
  useEffect(() => {
    if (!isPending && userRole && userRole !== dashboardKey) {
      router.replace(getDashboardHref(userRole));
    }
  }, [isPending, userRole, dashboardKey, router]);

  if (!isPending && userRole && userRole !== dashboardKey) {
    return (
      <Card className="rounded-2xl border-line-brand bg-brand-soft/50 py-0">
        <CardContent className="p-8 text-center">
          <p className="text-base font-semibold text-ink">
            Redirecting to your {getRoleLabel(userRole)} dashboard...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            {getRoleLabel(userRole ?? dashboardKey)} workspace
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {isListView ? (isQueueView ? "Schedule Queue" : "My Appointments") : dashboard.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-ink-body">
            {isListView
              ? isQueueView
                ? "Review upcoming consultations and keep clinic schedules running smoothly."
                : "Review your upcoming and past consultations in one place."
              : dashboard.description}
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/profile" />}
          variant="outline"
          className="h-11 rounded-xl border-line-brand bg-card px-5 text-ink hover:bg-accent-soft hover:text-ink"
        >
          <Settings className="mr-2 size-4" />
          Profile Settings
        </Button>
      </div>

      {!isPending && !session?.user ? (
        <Card className="mt-10 rounded-2xl border-line-brand bg-brand-soft/50 py-0">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Sign in to view your workspace</h2>
              <p className="mt-1 text-sm text-ink-body">
                Your dashboard, appointments, and queue will load once your session is active.
              </p>
            </div>
            <Button
              nativeButton={false}
              render={<Link href="/login" />}
              className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      ) : isListView ? (
        <Card className="mt-10 rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              {isQueueView ? <ClipboardList className="size-6" /> : <CalendarDays className="size-6" />}
            </div>
            <h2 className="mt-5 text-lg font-semibold text-ink">
              {isQueueView ? "No queue entries loaded" : "No appointments loaded"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              This view is ready for the backend {isQueueView ? "schedule" : "appointments"} API. Once
              connected, your live {isQueueView ? "queue" : "bookings"} will appear here automatically.
            </p>
            <Button
              nativeButton={false}
              render={<Link href={isQueueView ? "/dashboard/operator" : "/doctors"} />}
              className="mt-6 h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
            >
              {isQueueView ? "Back to Operator Dashboard" : "Find a Specialist"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {dashboard.highlights.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10"
              >
                <CardContent className="p-6">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-line-brand/60">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.detail}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
