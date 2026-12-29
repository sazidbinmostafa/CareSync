
import type { ReactNode } from "react";

import { PatientDashboardProvider } from "@/features/dashboards/patient/context/patient-dashboard-context";
import { PatientDashboardShell } from "@/features/dashboards/patient/components/patient-dashboard-shell";

export const metadata = {
  title: "Patient Dashboard | CareSync",
  description: "Manage your appointments, payments, and saved specialists.",
};

export default function PatientDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <PatientDashboardProvider>
      <PatientDashboardShell>{children}</PatientDashboardShell>
    </PatientDashboardProvider>
  );
}
