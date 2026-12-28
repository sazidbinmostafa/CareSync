import { Suspense } from "react";

import { RoleDashboard } from "@/components/dashboard/role-dashboard";

async function DashboardLoader({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  return <RoleDashboard role={role} />;
}

function DashboardFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="h-28 animate-pulse rounded-2xl border border-line bg-card" />
      <div className="grid gap-5 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-2xl border border-line bg-card" />
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  return (
    <main className="bg-background">
      <section className="container mx-auto px-5 py-28 sm:px-8">
        <Suspense fallback={<DashboardFallback />}>
          <DashboardLoader params={params} />
        </Suspense>
      </section>
    </main>
  );
}
