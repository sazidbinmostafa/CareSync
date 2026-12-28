import { Suspense } from "react";

import { OverviewView } from "@/features/dashboards/views/overview-view";

export default function OperatorOverviewPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-card" />}>
      <OverviewView />
    </Suspense>
  );
}
