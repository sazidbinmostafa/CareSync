
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

import { apiServerFetch } from "@/lib/api-server";
import { ApiError } from "@/lib/api-fetch";

import { PatientDashboardProvider } from "@/features/dashboards/patient/context/patient-dashboard-context";
import { PatientDashboardShell } from "@/features/dashboards/patient/components/patient-dashboard-shell";

export const metadata = {
  title: "Patient Dashboard | CareSync",
  description: "Manage your appointments, payments, and saved specialists.",
};

type PatientProfile = {
  id: string;
  role: "patient" | "operator" | "admin";
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

function PatientDashboardFallback() {
  return (
    <div className="space-y-6">
      <div className="h-24 animate-pulse rounded-2xl border border-line bg-card" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-2xl border border-line bg-card"
          />
        ))}
      </div>

      <div className="h-96 animate-pulse rounded-2xl border border-line bg-card" />
    </div>
  );
}

async function PatientDashboardContent({
  children,
}: {
  children: ReactNode;
}) {
  try {
    const response = await apiServerFetch<ApiResponse<PatientProfile>>(
      "/users/me",
      { auth: true },
    );

    if (response.data.role !== "patient") {
      redirect("/");
    }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect("/login?callbackURL=/dashboard/patient");
      }

      if (error.status === 403) {
        redirect("/account-blocked");
      }
    }

    throw error;
  }

  return (
    <PatientDashboardShell>
      {children}
    </PatientDashboardShell>
  );
}

export default function PatientDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <PatientDashboardProvider>
      <Suspense fallback={<PatientDashboardFallback />}>
        <PatientDashboardContent>
          {children}
        </PatientDashboardContent>
      </Suspense>
    </PatientDashboardProvider>
  );
}
