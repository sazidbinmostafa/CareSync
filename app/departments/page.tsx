
import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Activity,
  Brain,
  HeartPulse,
  Baby,
  Bone,
  Eye,
  Stethoscope,
  Smile,
  Ear,
  Sparkles,
  ShieldCheck,
  Search,
  Building2,
  Heart,
  type LucideIcon,
  CalendarClock,
} from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { departmentService } from "@/lib/department-service";

const departmentIcons: Record<string, LucideIcon> = {
  cardiology: HeartPulse,
  neurology: Brain,
  pediatrics: Baby,
  orthopedics: Bone,
  dermatology: Sparkles,
  ophthalmology: Eye,
  dentistry: Smile,
  ent: Ear,
  psychiatry: Brain,
  medicine: Stethoscope,
  "general medicine": Stethoscope,
  gynecology: Heart,
  surgery: Activity,
};

const iconStyles = [
  "bg-rose-500/10 text-rose-500",
  "bg-blue-500/10 text-blue-500",
  "bg-violet-500/10 text-violet-500",
  "bg-teal-500/10 text-teal-500",
  "bg-amber-500/10 text-amber-500",
  "bg-indigo-500/10 text-indigo-500",
];

function getDepartmentIcon(name: string) {
  return (
    departmentIcons[name.toLowerCase()] ??
    Stethoscope
  );
}

async function DepartmentsGrid() {
  const { departments } = await departmentService
    .listPublic({ limit: 50, page: 1 })
    .catch(() => ({ departments: [] }));

  const active = departments.filter(
    (department) => department.isActive !== false,
  );

  if (active.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line-brand bg-surface px-6 py-16 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Building2 className="size-8" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-ink">
          No departments available yet
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
          Our medical departments will appear here once an
          administrator adds them. Please check back soon.
        </p>

        <Button
          nativeButton={false}
          render={<Link href="/doctors" />}
          className="mt-6 rounded-xl bg-brand text-white hover:bg-brand-hover"
        >
          Explore Doctors
          <ArrowRight className="ml-2 size-4" />
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-brand uppercase">
            <span className="size-2 rounded-full bg-teal-500 " />
            EXPLORE OUR Clinics & Departments
          </div>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Find the right care for you
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">
            Browse our medical specialties and discover professionals
            ready to support your health journey.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-line bg-card px-4 py-2.5 sm:self-auto">
          <Building2 className="size-4 text-brand" />
          <span className="text-sm font-semibold text-ink">
            {active.length} Departments
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {active.map((department, index) => {
          const Icon = getDepartmentIcon(department.name);
          const iconStyle =
            iconStyles[index % iconStyles.length];

          return (
            <Link
              key={department.id}
              href={`/doctors?department=${encodeURIComponent(department.name)}`}
              className="group block h-full outline-none"
            >
              <Card className="relative h-full overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-line-brand group-hover:shadow-xl group-hover:shadow-brand/5 group-focus-visible:ring-2 group-focus-visible:ring-brand">
                <CardContent className="relative flex h-full flex-col p-6">
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex size-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${iconStyle}`}
                    >
                      <Icon className="size-7" strokeWidth={1.8} />
                    </div>

                    <span className="flex size-9 items-center justify-center rounded-full border border-line bg-background text-muted-foreground transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                      <ArrowRight className="size-4 transition-transform group-hover:-rotate-45" />
                    </span>
                  </div>

                  <div className="mt-7 flex-1">
                    <h3 className="text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-brand">
                      {department.name}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {department.description ||
                        `Explore specialized ${department.name.toLowerCase()} care from CareSync professionals.`}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                    <span className="text-xs font-semibold text-brand">
                      Explore specialists
                    </span>

                    <ArrowRight className="size-4 text-brand transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}

function DepartmentsFallback() {
  return (
    <div>
      <div className="mb-8 space-y-3">
        <div className="h-3 w-40 animate-pulse rounded bg-muted" />
        <div className="h-8 w-72 max-w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-2xl border border-line bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export default function DepartmentsPage() {
  return (
    <main className="overflow-hidden bg-background">

      {/* Departments */}
      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20 mt-14">
        <Suspense fallback={<DepartmentsFallback />}>
          <DepartmentsGrid />
        </Suspense>
      </section>

      {/* Why CareSync */}
      <section className="border-y border-line bg-surface/60">
        <div className="container mx-auto grid gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line-brand bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand">
              <Sparkles className="size-3.5" />
              THE CARESYNC DIFFERENCE
            </span>

            <h2 className="mt-5 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Healthcare that puts you first.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-8 text-muted-foreground">
              Finding the right specialist {"shouldn't"} be difficult.
              CareSync makes it easier to discover doctors, compare
              consultation options, and manage your appointments.
            </p>

            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              className="mt-7 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
            >
              Explore Doctors
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                title: "Verified professionals",
                description:
                  "Find specialists whose credentials are reviewed through our verification process.",
                style: "bg-teal-500/10 text-teal-500",
              },
              {
                icon: Search,
                title: "Easy discovery",
                description:
                  "Explore specialists by medical department and healthcare needs.",
                style: "bg-blue-500/10 text-blue-500",
              },
              {
                icon: CalendarClock,
                title: "Simple booking",
                description:
                  "Choose available consultation slots that fit your schedule.",
                style: "bg-violet-500/10 text-violet-500",
              },
              {
                icon: HeartPulse,
                title: "Patient-focused care",
                description:
                  "A convenient platform designed around your healthcare journey.",
                style: "bg-rose-500/10 text-rose-500",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-line bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-line-brand hover:shadow-lg hover:shadow-brand/5"
                >
                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${item.style}`}
                  >
                    <Icon className="size-5" />
                  </div>

                  <h3 className="mt-4 font-bold text-ink">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-[#09265C] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-[#0875F9]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-teal-400/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
              <HeartPulse className="size-7 text-teal-300" />
            </div>

            <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Your health journey starts here.
            </h2>

            <p className="mt-4 text-sm leading-7 text-blue-100/80 sm:text-base">
              Find the right specialist and take the next step
              toward better healthcare with CareSync.
            </p>

            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              className="mt-8 h-12 rounded-xl bg-white px-7 font-semibold text-[#09265C] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Find Your Doctor
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
