import { Suspense } from "react";

import { DoctorsCatalog } from "@/components/doctors/doctors-catalog";
import { PageIntro } from "@/components/layout/page-intro";
import { listDoctors } from "@/lib/doctors-service";

async function DoctorsLoader() {
  const result = await listDoctors({ page: 1, limit: 12, sort: "recommended" }).catch(() => ({
    doctors: [],
    pagination: null,
  }));
  return <DoctorsCatalog initialDoctors={result.doctors} initialPagination={result.pagination} />;
}

function CatalogFallback() {
  return (
    <div className="space-y-4">
      <div className="h-40 animate-pulse rounded-2xl border border-line bg-card" />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl border border-line bg-card" />
        ))}
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <main className="bg-background">
      <PageIntro
        eyebrow="Find Specialists"
        title="Find the right specialist for your care."
        description="Browse verified doctors, filter by department, location, and consultation fee, then book an available slot."
        align="left"
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <Suspense fallback={<CatalogFallback />}>
          <DoctorsLoader />
        </Suspense>
      </section>
    </main>
  );
}

