import type { ReactNode } from "react";
import type { Metadata } from "next";

import { AdminDashboardShell } from "@/features/dashboards/admin/components/admin-dashboard-shell";

export const metadata: Metadata = {
  title: "Admin Dashboard | CareSync",
  description: "Manage users, doctor verification, departments, appointments, payments, and analytics.",
};

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return <AdminDashboardShell>{children}</AdminDashboardShell>;
}
