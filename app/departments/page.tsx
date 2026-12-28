import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Card, CardContent } from "@/components/ui/card";
import { departments } from "@/components/home/home-data";

type DepartmentsPageProps = {
  searchParams?: Promise<{ category?: string }>;
};

async function DepartmentsContent({ searchParams }: DepartmentsPageProps) {
  const params = (await searchParams) ?? {};
  const selectedCategory = params.category?.toLowerCase();

  return (
    <main className="bg-card">
      <PageIntro
        eyebrow="Departments"
        title="Explore medical specialties."
        description="Choose a department to discover the right kind of specialist for your needs."
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((department) => {
            const Icon = department.icon;
            const isSelected = selectedCategory === department.name.toLowerCase();

            return (
              <Link
                key={department.name}
                href={`/doctors?department=${encodeURIComponent(department.name)}`}
                className="group block"
              >
                <Card
                  className={`h-full rounded-2xl py-0 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-blue-900/5 ${
                    isSelected ? "border-brand/40 bg-brand-soft/40" : "border-line bg-card"
                  }`}
                >
                  <CardContent className="flex items-center gap-5 p-6">
                    <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${department.color}`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-ink transition-colors group-hover:text-brand">
                        {department.name}
                      </h2>
                      <p className="mt-1 text-sm text-ink-body">{department.description}</p>
                      <p className="mt-3 text-xs font-medium text-brand">{department.count}</p>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground/80 transition-colors group-hover:text-brand" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function DepartmentsPageFallback() {
  return (
    <main className="bg-card">
      <PageIntro
        eyebrow="Departments"
        title="Explore medical specialties."
        description="Choose a department to discover the right kind of specialist for your needs."
      />
      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-surface-soft" />
          ))}
        </div>
      </section>
    </main>
  );
}

export default function DepartmentsPage({ searchParams }: DepartmentsPageProps) {
  return (
    <Suspense fallback={<DepartmentsPageFallback />}>
      <DepartmentsContent searchParams={searchParams} />
    </Suspense>
  );
}