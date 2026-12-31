"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminService, type AdminAnalytics } from "@/lib/admin-service";

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await adminService.getAnalytics());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load platform analytics.");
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
        if (active) setError(e instanceof Error ? e.message : "Failed to load platform analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const maxBookings = Math.max(
    1,
    ...(data?.monthlyBookingTrends?.map((r) => r.bookings) ?? [1]),
  );
  const maxRevenue = Math.max(
    1,
    ...(data?.monthlyRevenueTrends?.map((r) => r.revenue) ?? [1]),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
            Revenue &amp; Growth Analytics
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Real MongoDB aggregations for monthly bookings, verified revenue, and top specialties.
          </p>
        </div>
        <Button variant="outline" className="rounded-xl border-line" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-60 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
                  <Wallet className="size-4 text-brand" /> Gross Paid Revenue
                </p>
                <p className="mt-3 text-2xl font-bold text-ink">
                  BDT {Number(data.grossPaidRevenue || 0).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Verified paid payments only
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
                  <TrendingUp className="size-4 text-brand-teal" /> Total Transactions
                </p>
                <p className="mt-3 text-2xl font-bold text-ink">
                  {data.paymentTransactionStats?.totalTransactions ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {data.paymentTransactionStats?.paidTransactions ?? 0} paid •{" "}
                  {data.paymentTransactionStats?.failedTransactions ?? 0} failed
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
                  <BarChart3 className="size-4 text-brand" /> Completion Summary
                </p>
                <p className="mt-3 text-2xl font-bold text-ink">
                  {data.completedAppointments} / {data.totalAppointments}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Completed vs total appointments
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-ink">Monthly bookings</h2>
                {data.monthlyBookingTrends.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">No booking data yet.</p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {data.monthlyBookingTrends.map((row) => (
                      <div key={row.month} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-ink">{row.month}</span>
                          <span className="text-muted-foreground">{row.bookings} bookings</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{ width: `${Math.max(4, (row.bookings / maxBookings) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-ink">Monthly verified revenue</h2>
                {data.monthlyRevenueTrends.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">No verified paid revenue yet.</p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {data.monthlyRevenueTrends.map((row) => (
                      <div key={row.month} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-ink">{row.month}</span>
                          <span className="text-muted-foreground">
                            BDT {Number(row.revenue || 0).toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-brand-teal"
                            style={{ width: `${Math.max(4, (row.revenue / maxRevenue) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-ink">Top specialties</h2>
              {data.topSpecialties.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">No specialty volume recorded yet.</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {data.topSpecialties.map((item) => (
                    <div key={item.specialty} className="rounded-xl border border-line bg-surface p-4">
                      <p className="font-semibold text-ink">{item.specialty}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.department || "CareSync"} • {item.appointments} appointments
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-6 rounded-xl bg-surface p-3 text-xs leading-6 text-muted-foreground">
                {data.revenueNote}
              </p>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
