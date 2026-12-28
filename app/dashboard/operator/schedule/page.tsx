import { Suspense } from "react";

import { ScheduleView } from "@/features/dashboards/views/schedule-view";

export default function OperatorSchedulePage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-card" />}>
      <ScheduleView />
    </Suspense>
  );
}
