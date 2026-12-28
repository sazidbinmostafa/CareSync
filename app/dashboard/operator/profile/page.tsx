import { Suspense } from "react";

import { DoctorProfileView } from "@/features/dashboards/views/doctor-profile-view";

export default function OperatorProfilePage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-card" />}>
      <DoctorProfileView />
    </Suspense>
  );
}
