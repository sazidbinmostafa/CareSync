import { Suspense } from "react";

import { AnalyticsView } from "@/features/dashboards/views/analytics-view";

export default function OperatorAnalyticsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-card" />}>
      <AnalyticsView />
    </Suspense>
  );
}
