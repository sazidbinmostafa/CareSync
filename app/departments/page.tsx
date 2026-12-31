import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { departmentService } from "@/lib/department-service";

async function DepartmentsGrid() {
  const { departments } = await departmentService.listPublic({ limit: 50, page: 1 }).catch(() => ({ departments: [] }));
  const active = departments.filter((d) => d.isActive !== false);

  if (active.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line-brand bg-surface p-10 text-center">
        <p className="text-base font-semibold text-ink">No departments available yet</p>
        <p className="mt-2 text-sm text-muted-foreground">Departments will appear here once an administrator adds them.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {active.map((department) => (
        <Card key={department.id} className="group rounded-2xl border-line bg-card py-0 shadow-sm transition-all hover:-translate-y-1 hover:border-line-brand hover:shadow-lg hover:shadow-brand/5 dark:shadow-black/10">
          <CardContent className="flex h-full flex-col p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Department</p>
            <h2 className="mt-3 text-xl font-semibold text-ink">{department.name}</h2>
            <p className="mt-3 flex-1 text-sm leading-7 text-ink-body">{department.description || "Specialized medical care from verified CareSync professionals."}</p>
            <Link href={`/doctors?department=${encodeURIComponent(department.name)}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-hover">
              View specialists
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function DepartmentsFallback() {
  return <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="h-44 animate-pulse rounded-2xl border border-line bg-card" />)}</div>;
}

export default function DepartmentsPage() {
  return (
    <main className="bg-background">
      <PageIntro
        eyebrow="Clinics & Departments"
        title="Care for every need, in one place."
        description="Explore active medical departments and connect with verified specialists who match your health needs."
        align="left"
        actions={
          <Button nativeButton={false} render={<Link href="/doctors" />} className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover">
            Find a Specialist
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        }
      />
      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <Suspense fallback={<DepartmentsFallback />}>
          <DepartmentsGrid />
        </Suspense>
      </section>
    </main>
  );
}
