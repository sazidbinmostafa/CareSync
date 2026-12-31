"use client";

import { useState } from "react";
import { CheckCircle2, TrendingUp, Wallet, Percent } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import {
  getMonthlyRevenue,
  getMonthlyTrends,
  getStatusDistribution,
  getWeeklyTrends,
} from "@/features/dashboards/services/dashboard-service";
import { StatCard } from "@/features/dashboards/components/stat-card";
import { DashboardPageHeader } from "@/features/dashboards/components/page-header";
import { RevenueBarChart } from "@/features/dashboards/components/charts/revenue-bar-chart";
import { AppointmentTrendsChart } from "@/features/dashboards/components/charts/appointment-trends-chart";
import { StatusDonutChart } from "@/features/dashboards/components/charts/status-donut-chart";
import { formatCurrency } from "@/features/dashboards/utils/date-time";
import { isVerifiedPaidPayment } from "@/lib/payment-service";

export function AnalyticsView() {
  const { todayKey, appointments, payments, error } = useDoctorDashboard();
  const [revenueMonths, setRevenueMonths] = useState<6 | 12>(6);
  const [trendRange, setTrendRange] = useState<"weekly" | "monthly">("monthly");

  const completed = appointments.filter((a) => a.status === "completed");
  const nonCancelled = appointments.filter(
    (a) => a.status !== "rejected" && a.status !== "cancelled" && a.status !== "expired",
  );
  const paidPayments = payments.filter(isVerifiedPaidPayment);
  const totalRevenue = paidPayments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0,
  );
  const completionRate = nonCancelled.length
    ? Math.round((completed.length / nonCancelled.length) * 100)
    : 0;
  const avgFee = paidPayments.length ? Math.round(totalRevenue / paidPayments.length) : 0;

  const revenueData = getMonthlyRevenue(payments, todayKey, revenueMonths);
  const rangeRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
  const trendsData =
    trendRange === "monthly"
      ? getMonthlyTrends(appointments, todayKey, 6)
      : getWeeklyTrends(appointments, todayKey);
  const statusSlices = getStatusDistribution(appointments);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Analytics"
        title="Practice Analytics"
        description="Track verified paid revenue, completed appointments, booking trends, and status breakdown."
      />

      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-700 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Verified Paid Revenue"
          value={formatCurrency(totalRevenue)}
          subtext="From verified paid transactions only"
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          label="Completed Appointments"
          value={String(completed.length)}
          subtext={`${nonCancelled.length} active or completed bookings`}
          icon={CheckCircle2}
          accent="teal"
          delay={0.05}
        />
        <StatCard
          label="Completion Rate"
          value={`${completionRate}%`}
          subtext="Completed share of non-cancelled/declined bookings"
          icon={Percent}
          accent="amber"
          delay={0.1}
        />
        <StatCard
          label="Average per Paid Payment"
          value={formatCurrency(avgFee)}
          subtext="Mean of verified paid transactions"
          icon={TrendingUp}
          accent="navy"
          delay={0.15}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10 xl:col-span-2">
          <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
                Monthly Verified Paid Revenue
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Last {revenueMonths} months total:{" "}
                <span className="font-semibold text-foreground">{formatCurrency(rangeRevenue)}</span>
              </p>
            </div>
            <div className="inline-flex w-fit rounded-xl border border-line bg-surface p-1">
              {([6, 12] as const).map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setRevenueMonths(months)}
                  className={cn(
                    "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                    revenueMonths === months
                      ? "bg-[#0875F9] text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {months} months
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="px-3 pb-6 sm:px-5">
            <RevenueBarChart data={revenueData} />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
          <CardHeader className="p-6 pb-0">
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              Status Distribution
            </CardTitle>
            <p className="text-xs text-muted-foreground">Breakdown of all appointment statuses</p>
          </CardHeader>
          <CardContent className="p-6">
            <StatusDonutChart slices={statusSlices} />
            <div className="mt-6 space-y-2 border-t border-line pt-5">
              {statusSlices.map((slice) => (
                <div key={slice.status} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ backgroundColor: slice.color }} />
                    {slice.label}
                  </span>
                  <span className="h-1.5 w-24 overflow-hidden rounded-full bg-surface">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${slice.percentage}%`, backgroundColor: slice.color }}
                    />
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              Appointment Trends
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Compare total bookings against completed consultations over time
            </p>
          </div>
          <div className="inline-flex w-fit rounded-xl border border-line bg-surface p-1">
            {(["weekly", "monthly"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTrendRange(item)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                  trendRange === item
                    ? "bg-[#0875F9] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item === "weekly" ? "Weekly (8 weeks)" : "Monthly (6 months)"}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="px-3 pb-6 sm:px-5">
          <AppointmentTrendsChart data={trendsData} />
        </CardContent>
      </Card>
    </div>
  );
}
