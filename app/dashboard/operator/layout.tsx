import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";

import { DoctorDashboardProvider } from "@/features/dashboards/context/doctor-dashboard-context";
import { DashboardShell } from "@/features/dashboards/components/dashboard-shell";

export const metadata: Metadata = {
  title: "Doctor Dashboard | CareSync",
  description: "Manage doctor appointments, schedule availability, profile, and practice analytics.",
};

function ShellFallback() {
  return (
    <div className="bg-background px-5 pt-28 pb-20" aria-busy="true">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-28 animate-pulse rounded-2xl border border-line bg-card" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-line bg-card" />
      </div>
    </div>
  );
}

export default function OperatorDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <DoctorDashboardProvider>
      <Suspense fallback={<ShellFallback />}>
        <DashboardShell>{children}</DashboardShell>
      </Suspense>
    </DoctorDashboardProvider>
  );
}
