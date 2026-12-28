import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Clinics & Departments | CareSync",
  description: "Browse CareSync medical departments and find the right specialist for your needs.",
};

const departments = [
  { name: "Cardiology", description: "Heart and cardiovascular care from trusted specialists.", href: "/doctors?department=Cardiology" },
  { name: "Neurology", description: "Brain, nerve, and neurological condition support.", href: "/doctors?department=Neurology" },
  { name: "Pediatrics", description: "Compassionate healthcare for infants, children, and teens.", href: "/doctors?department=Pediatrics" },
  { name: "Dermatology", description: "Skin, hair, and allergy care with clear treatment plans.", href: "/doctors?department=Dermatology" },
  { name: "Orthopedics", description: "Bone, joint, and mobility care for active, healthy living.", href: "/doctors?department=Orthopedics" },
  { name: "General Medicine", description: "Primary care, checkups, and everyday health support.", href: "/doctors?department=General%20Medicine" },
  { name: "Psychiatry", description: "Mental wellness support with confidential, patient-first care.", href: "/doctors?department=Psychiatry" },
  { name: "Ophthalmology", description: "Eye and vision care from experienced specialists.", href: "/doctors?department=Ophthalmology" },
];

export default function DepartmentsPage() {
  return (
    <main className="bg-background">
      <PageIntro
        eyebrow="Clinics & Departments"
        title="Care for every need, in one place."
        description="Explore medical departments and connect with verified specialists who match your health needs."
        align="left"
        actions={
          <Button nativeButton={false} render={<Link href="/doctors" />} className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover">
            Find a Specialist
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        }
      />
      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {departments.map((department) => (
            <Card key={department.name} className="group rounded-2xl border-line bg-card py-0 shadow-sm transition-all hover:-translate-y-1 hover:border-line-brand hover:shadow-lg hover:shadow-brand/5 dark:shadow-black/10">
              <CardContent className="flex h-full flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Department</p>
                <h2 className="mt-3 text-xl font-semibold text-ink">{department.name}</h2>
                <p className="mt-3 flex-1 text-sm leading-7 text-ink-body">{department.description}</p>
                <Link href={department.href} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-hover">
                  View specialists
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
