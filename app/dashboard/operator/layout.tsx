
import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { apiServerFetch } from "@/lib/api-server";
import { ApiError } from "@/lib/api-fetch";

import { DoctorDashboardProvider } from "@/features/dashboards/context/doctor-dashboard-context";
import { DashboardShell } from "@/features/dashboards/components/dashboard-shell";

export const metadata: Metadata = {
  title: "Doctor Dashboard | CareSync",
  description:
    "Manage doctor appointments, schedule availability, profile, and practice analytics.",
};

type OperatorProfile = {
  id: string;
  role: "patient" | "operator" | "admin";
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

async function OperatorDashboardContent({
  children,
}: {
  children: ReactNode;
}) {
  try {
    const response = await apiServerFetch<ApiResponse<OperatorProfile>>(
      "/users/me",
      { auth: true },
    );

    if (response.data.role !== "operator") {
      redirect("/");
    }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect("/login?callbackURL=/dashboard/operator");
      }

      if (error.status === 403) {
        redirect("/account-blocked");
      }
    }

    throw error;
  }

  return <DashboardShell>{children}</DashboardShell>;
}

function ShellFallback() {
  return (
    <div className="min-h-screen animate-pulse space-y-6 bg-background px-5 py-10">
      <div className="h-10 w-64 rounded-xl bg-muted" />
      <div className="grid gap-5 md:grid-cols-3">
        <div className="h-32 rounded-2xl bg-muted" />
        <div className="h-32 rounded-2xl bg-muted" />
        <div className="h-32 rounded-2xl bg-muted" />
      </div>
      <div className="h-80 rounded-2xl bg-muted" />
    </div>
  );
}

export default function OperatorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DoctorDashboardProvider>
      <Suspense fallback={<ShellFallback />}>
        <OperatorDashboardContent>{children}</OperatorDashboardContent>
      </Suspense>
    </DoctorDashboardProvider>
  );
}
