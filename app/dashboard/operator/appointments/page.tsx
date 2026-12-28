import { Suspense } from "react";

import { AppointmentsView } from "@/features/dashboards/views/appointments-view";

export default function OperatorAppointmentsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-card" />}>
      <AppointmentsView />
    </Suspense>
  );
}
