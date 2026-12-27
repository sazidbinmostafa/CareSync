import Link from "next/link";
import { Suspense } from "react";
import { Search, Stethoscope } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { departments } from "@/components/home/home-data";

type DoctorsPageProps = {
  searchParams?: Promise<{ department?: string }>;
};

async function DoctorsContent({ searchParams }: DoctorsPageProps) {
  const params = (await searchParams) ?? {};
  const selectedDepartment = params.department;

  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="Find Specialists"
        title={selectedDepartment ? `${selectedDepartment} specialists` : "Find the right specialist for your care."}
        description="Browse departments and discover trusted healthcare professionals. Search and booking flows will be connected in upcoming phases."
        align="left"
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/departments" />}
            variant="outline"
            className="h-11 rounded-xl border-blue-200 px-6 text-[#09265C] hover:bg-blue-50 hover:text-[#09265C]"
          >
            Browse Departments
          </Button>
        }
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <Card className="rounded-2xl border-dashed border-blue-200 bg-[#F8FBFF] py-0 shadow-none">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0875F9] shadow-sm">
              <Search className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-[#09265C]">Doctor listings coming next</h2>
              <p className="mt-1 text-sm leading-7 text-[#58768D]">
                {selectedDepartment
                  ? `You selected ${selectedDepartment}. Specialist profiles and filters will appear here.`
                  : "Specialist profiles, filters, and appointment booking will appear here as the platform is built out."}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-medium text-[#58768D] shadow-sm">
              <Stethoscope className="h-4 w-4 text-[#0875F9]" />
              {departments.length} departments available
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function DoctorsPageFallback() {
  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="Find Specialists"
        title="Find the right specialist for your care."
        description="Browse departments and discover trusted healthcare professionals. Search and booking flows will be connected in upcoming phases."
        align="left"
      />
      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="h-28 animate-pulse rounded-2xl border border-blue-100 bg-[#F8FBFF]" />
      </section>
    </main>
  );
}

export default function DoctorsPage({ searchParams }: DoctorsPageProps) {
  return (
    <Suspense fallback={<DoctorsPageFallback />}>
      <DoctorsContent searchParams={searchParams} />
    </Suspense>
  );
}