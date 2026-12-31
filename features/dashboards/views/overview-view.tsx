
"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Eye,
  Hourglass,
  LayoutGrid,
  UserRound,
  Wallet,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import {
  getOverviewStats,
  getStatusDistribution,
  getUpcomingAppointments,
  getWeeklyRevenue,
  getMonthlyRevenue,
} from "@/features/dashboards/services/dashboard-service";

import { StatCard } from "@/features/dashboards/components/stat-card";
import { AppointmentStatusBadge } from "@/features/dashboards/components/status-badge";
import {
  DashboardPageHeader,
  VerifiedBadge,
} from "@/features/dashboards/components/page-header";
import { RevenueBarChart } from "@/features/dashboards/components/charts/revenue-bar-chart";
import { StatusDonutChart } from "@/features/dashboards/components/charts/status-donut-chart";
import { AppointmentDetailsSheet } from "@/features/dashboards/components/appointment-details-sheet";

import {
  formatCurrency,
  formatDateLabel,
  formatRelativeDay,
  formatTimeRange,
} from "@/features/dashboards/utils/date-time";

import type { AppointmentStatus } from "@/types/dashboard";

// Keep the initial server and client hydration snapshots identical.
const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const activityIconMap = {
  booking: CalendarDays,
  status: CheckCircle2,
  schedule: CalendarClock,
  profile: UserRound,
} as const;

export function OverviewView() {
  const {
    todayKey,
    profile,
    appointments,
    payments,
    activities,
    loading,
    error,
    refreshDashboard,
    changeAppointmentStatus,
  } = useDoctorDashboard();

  const [range, setRange] = useState<"weekly" | "monthly">("weekly");
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsReject, setDetailsReject] = useState(false);

  // false on the server and during initial hydration.
  // true after hydration, allowing the actual dashboard date to display.
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-card" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl bg-card"
            />
          ))}
        </div>

        <div className="h-80 animate-pulse rounded-2xl bg-card" />

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-card" />
          <div className="h-80 animate-pulse rounded-2xl bg-card" />
        </div>
      </div>
    );
  }

  const dashboardToday = todayKey;

  const stats = getOverviewStats(
    appointments,
    dashboardToday,
    payments,
  );

  const upcoming = getUpcomingAppointments(
    appointments,
    dashboardToday,
    5,
  );

  const statusSlices = getStatusDistribution(appointments);

  const revenueData =
    range === "weekly"
      ? getWeeklyRevenue(payments, dashboardToday)
      : getMonthlyRevenue(payments, dashboardToday, 6);

  const rangeRevenue = revenueData.reduce(
    (sum, item) => sum + item.revenue,
    0,
  );

  const greetingName = profile?.name?.trim() || "Doctor";

  const openDetails = (id: string, reject = false) => {
    setDetailsId(id);
    setDetailsReject(reject);
    setDetailsOpen(true);
  };

  const renderQuickActions = (
    appointmentId: string,
    status: AppointmentStatus,
  ) => {
    if (status === "pending") {
      return (
        <>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              changeAppointmentStatus(appointmentId, "confirmed")
            }
            className="h-8 rounded-lg bg-[#0875F9] px-2.5 text-xs font-semibold text-white hover:bg-[#0666dd]"
          >
            <Check className="mr-1 size-3.5" />
            Accept
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => openDetails(appointmentId, true)}
            aria-label="Reject appointment request"
            className="h-8 rounded-lg border-rose-500/25 px-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
          >
            <X className="size-3.5" />
            <span className="sr-only">Reject</span>
          </Button>
        </>
      );
    }

    if (status === "confirmed") {
      return (
        <Button
          type="button"
          size="sm"
          onClick={() =>
            changeAppointmentStatus(appointmentId, "completed")
          }
          className="h-8 rounded-lg bg-[#08BFAF] px-2.5 text-xs font-semibold text-white hover:opacity-90"
        >
          <Check className="mr-1 size-3.5" />
          Complete
        </Button>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-700 dark:text-rose-200">
          <span>{error}</span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() =>
              void refreshDashboard().catch(() => undefined)
            }
            className="rounded-xl"
          >
            Retry
          </Button>
        </div>
      ) : null}

      <DashboardPageHeader
        eyebrow={formatDateLabel(dashboardToday, "long")}
        title={`Welcome back, ${greetingName}`}
        description="Here's what's happening with your consultations, schedule, and practice today."
        badge={profile?.verified ? <VerifiedBadge /> : undefined}
        actions={
          <>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/operator/schedule" />}
              variant="outline"
              className="h-10 rounded-xl border-line-brand bg-card px-4 text-sm font-semibold text-brand hover:bg-brand-soft"
            >
              <CalendarClock className="mr-2 size-4" />
              Manage Schedule
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/dashboard/operator/profile" />}
              className="h-10 rounded-xl bg-[#0875F9] px-4 text-sm font-semibold text-white hover:bg-[#0666dd]"
            >
              Edit Profile
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </>
        }
      />

      {/* Overview statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Appointments"
          value={String(stats.totalAppointments)}
          subtext={`${stats.totalIncludingRejected} requests recorded including rejected`}
          icon={CalendarDays}
          accent="blue"
          href="/dashboard/operator/appointments"
        />

        <StatCard
          label="Today's Appointments"
          value={String(stats.todayCount)}
          subtext={`${stats.todayCompleted} completed • ${stats.todayCount - stats.todayCompleted} remaining`}
          icon={Clock3}
          accent="teal"
          delay={0.05}
        />

        <StatCard
          label="Pending Requests"
          value={String(stats.pendingCount)}
          subtext="Requests waiting for your response"
          icon={Hourglass}
          accent="amber"
          href="/dashboard/operator/appointments?status=pending"
          delay={0.1}
        />

        <StatCard
          label="Verified Paid Revenue"
          value={formatCurrency(stats.totalEarnings)}
          subtext={`From ${stats.paidCount} verified paid payment${stats.paidCount === 1 ? "" : "s"}`}
          icon={Wallet}
          accent="navy"
          href="/dashboard/operator/analytics"
          delay={0.15}
        />
      </div>

      {/* Revenue and appointment status */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10 xl:col-span-2">
          <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
                Revenue Overview
              </CardTitle>

              <p className="mt-1.5 text-xs text-muted-foreground">
                {range === "weekly" ? "Last 7 days" : "Last 6 months"}{" "}
                verified paid revenue:{" "}
                <span className="font-semibold text-foreground">
                  {formatCurrency(rangeRevenue)}
                </span>
              </p>
            </div>

            <div className="inline-flex w-fit rounded-xl border border-line bg-surface p-1">
              {(["weekly", "monthly"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRange(item)}
                  className={cn(
                    "rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                    range === item
                      ? "bg-[#0875F9] text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="px-3 pb-5 sm:px-5">
            <RevenueBarChart data={revenueData} />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
          <CardHeader className="flex flex-row items-center justify-between p-6 pb-0">
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              Status Overview
            </CardTitle>

            <span className="text-xs text-muted-foreground">
              All requests
            </span>
          </CardHeader>

          <CardContent className="p-6">
            <StatusDonutChart slices={statusSlices} />

            <Link
              href="/dashboard/operator/analytics"
              className="mt-6 flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-xs font-semibold text-brand transition hover:bg-brand-soft"
            >
              View detailed analytics
              <ArrowRight className="size-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming appointments and quick actions */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10 xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between p-6 pb-4">
            <div>
              <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
                Upcoming Appointments
              </CardTitle>

              <p className="mt-1 text-xs text-muted-foreground">
                Next confirmed visits and pending requests
              </p>
            </div>

            <Link
              href="/dashboard/operator/appointments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            {upcoming.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line py-10 text-center text-sm text-muted-foreground">
                No upcoming appointments right now.
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {upcoming.map((appointment) => (
                  <li
                    key={appointment.id}
                    className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-xs font-bold text-brand">
                        {getInitials(appointment.patientName)}
                      </span>

                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {appointment.patientName}

                          <span className="ml-2 text-xs font-normal text-muted-foreground">
                            ({appointment.consultationType})
                          </span>
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {appointment.date === dashboardToday
                            ? "Today"
                            : formatDateLabel(appointment.date)}{" "}
                          •{" "}
                          {formatTimeRange(
                            appointment.startTime,
                            appointment.endTime,
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pl-14 sm:pl-0">
                      <AppointmentStatusBadge
                        status={appointment.status}
                      />

                      <span className="mr-1 text-sm font-bold text-foreground">
                        {formatCurrency(appointment.fee)}
                      </span>

                      {renderQuickActions(
                        appointment.id,
                        appointment.status,
                      )}

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => openDetails(appointment.id)}
                        className="h-8 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-brand"
                      >
                        <Eye className="size-3.5" />
                        <span className="sr-only">View details</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
          <CardHeader className="p-6 pb-3">
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              Quick Actions
            </CardTitle>

            <p className="text-xs text-muted-foreground">
              Common tasks for your practice
            </p>
          </CardHeader>

          <CardContent className="space-y-3 p-6 pt-2">
            {[
              {
                href: "/dashboard/operator/schedule",
                icon: CalendarClock,
                title: "Manage Schedule",
                detail: "Add, edit, or block time slots",
              },
              {
                href: "/dashboard/operator/appointments?status=pending",
                icon: Hourglass,
                title: "Review Requests",
                detail: `${pendingText(stats.pendingCount)} awaiting review`,
              },
              {
                href: "/dashboard/operator/profile",
                icon: UserRound,
                title: "Update Doctor Profile",
                detail: "Fee, bio, and practice location",
              },
              {
                href: "/dashboard/operator/analytics",
                icon: LayoutGrid,
                title: "Practice Analytics",
                detail: "Revenue and appointment trends",
              },
            ].map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-3.5 rounded-2xl border border-line bg-surface/40 p-3.5 transition hover:border-line-brand hover:bg-brand-soft/40"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-[#0875F9] group-hover:text-white">
                    <Icon className="size-5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground">
                      {action.title}
                    </span>

                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {action.detail}
                    </span>
                  </span>

                  <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Recent appointment activity */}
      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardHeader className="p-6 pb-3">
          <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
            Recent Appointment Activity
          </CardTitle>

          <p className="text-xs text-muted-foreground">
            Recent appointment status and booking updates
          </p>
        </CardHeader>

        <CardContent className="p-6 pt-2">
          {activities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line py-10 text-center text-sm text-muted-foreground">
              No appointment activity yet. Updates appear here when
              patients book or appointment statuses change.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {activities.slice(0, 6).map((item) => {
                const Icon = activityIconMap[item.type];

                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-2xl border border-line bg-surface/40 p-4"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="size-4" />
                    </span>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {item.description}
                      </p>

                      <p className="mt-2 text-[11px] font-medium text-brand">
                        {item.dayOffset === 0
                          ? item.timeLabel
                          : formatRelativeDay(item.dayOffset)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <AppointmentDetailsSheet
        appointmentId={detailsId}
        open={detailsOpen}
        initialRejectMode={detailsReject}
        onOpenChange={(open) => {
          setDetailsOpen(open);

          if (!open) {
            setDetailsReject(false);
          }
        }}
      />
    </div>
  );
}

function pendingText(count: number) {
  return `${count} request${count === 1 ? "" : "s"}`;
}
