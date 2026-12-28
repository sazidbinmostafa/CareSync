import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Compass,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Users,
} from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { advisoryTeam, clinicalStandards, partnerCenters } from "@/lib/care-data";

export const metadata: Metadata = {
  title: "About CareSync | Your Health. Our Priority.",
  description:
    "Learn how CareSync helps patients find trusted specialists, book with confidence, and manage care in one place.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Trusted connections",
    description:
      "We help patients discover verified specialists with clear profiles, departments, and consultation details.",
  },
  {
    icon: Sparkles,
    title: "Simple experiences",
    description:
      "From finding a doctor to confirming a visit, CareSync reduces friction so care feels easier to access.",
  },
  {
    icon: HeartHandshake,
    title: "Patient-first care",
    description:
      "Every feature is designed around real people — making healthcare feel more human, calm, and supportive.",
  },
];

const stats = [
  { value: "6+", label: "Medical departments" },
  { value: "24/7", label: "Access to information" },
  { value: "Secure", label: "Account & session handling" },
  { value: "Fast", label: "Simple booking flow" },
];

const steps = [
  {
    icon: Stethoscope,
    title: "Find the right specialist",
    description: "Browse departments and doctors to match your needs and preferences.",
  },
  {
    icon: CalendarCheck,
    title: "Book with confidence",
    description: "Choose a suitable time and get clear appointment details without the back-and-forth.",
  },
  {
    icon: Users,
    title: "Stay connected to care",
    description: "Manage your healthcare journey from one place, with support when you need it.",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-background">
      <PageIntro
        eyebrow="About CareSync"
        title="Healthcare access, made clearer and more connected."
        description="CareSync helps people find the right specialists, book appointments with confidence, and navigate their care journey with less stress."
        actions={
          <>
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
            >
              Find a Specialist
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/contact" />}
              variant="outline"
              className="h-11 rounded-xl border-line-brand bg-card/60 px-6 text-ink hover:bg-accent-soft hover:text-ink"
            >
              Contact Us
            </Button>
          </>
        }
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <Badge className="rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
              Our vision &amp; mission
            </Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Better care starts with a better experience.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-ink-body">
              Healthcare can feel overwhelming — finding the right doctor, understanding options, and booking at the
              right time shouldn&apos;t add to that stress. CareSync brings discovery, scheduling, and trusted
              information together in one calm, easy-to-use platform.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-line bg-card p-5 shadow-sm dark:shadow-black/10"
              >
                <p className="text-2xl font-bold text-brand">{stat.value}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <Card
                key={value.title}
                className="group rounded-2xl border-line bg-card py-0 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-line-brand hover:shadow-lg hover:shadow-brand/5 dark:shadow-black/10"
              >
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-line-brand/60">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{value.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-ink-body">{value.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Card className="rounded-2xl border-line-brand bg-brand-soft/40 py-0 dark:shadow-black/10">
            <CardContent className="p-7">
              <div className="flex size-12 items-center justify-center rounded-xl bg-brand text-white">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-ink">Our vision</h3>
              <p className="mt-3 text-sm leading-7 text-ink-body">
                A healthcare experience where finding the right specialist is effortless, transparent, and
                built on lasting trust — for every patient, in every community we serve.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line-brand bg-teal-soft/40 py-0 dark:shadow-black/10">
            <CardContent className="p-7">
              <div className="flex size-12 items-center justify-center rounded-xl bg-brand-teal text-white">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-ink">Our mission</h3>
              <p className="mt-3 text-sm leading-7 text-ink-body">
                To connect patients with verified medical specialists, simplify appointment booking and
                payment, and give clinics dependable tools for coordinated, patient-first care.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge className="rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand hover:bg-accent-soft">
              How it works
            </Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Care that feels simple from the start.
            </h2>
            <p className="mt-4 text-base leading-8 text-ink-body">
              A clear path from finding help to getting the care you need.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-line bg-card p-6 shadow-sm dark:shadow-black/10"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-soft text-teal-ink ring-1 ring-brand-teal/20">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-semibold text-muted-foreground/70">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-ink-body">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
            Healthcare Advisory Team
          </Badge>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Guided by experienced clinicians.
          </h2>
          <p className="mt-4 text-base leading-8 text-ink-body">
            Our medical advisors review clinical standards, specialist verification, and patient safety
            practices across the platform.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {advisoryTeam.map((member) => (
            <Card
              key={member.name}
              className="rounded-2xl border-line bg-card py-0 shadow-sm transition-all hover:-translate-y-1 hover:border-line-brand hover:shadow-lg hover:shadow-brand/5 dark:shadow-black/10"
            >
              <CardContent className="p-6 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-lg font-semibold text-white">
                  {member.initials}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{member.name}</h3>
                <p className="mt-1 text-sm font-medium text-brand">{member.role}</p>
                <p className="mt-2 text-sm text-muted-foreground">{member.specialty}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge className="rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand hover:bg-accent-soft">
              Partner Medical Centers
            </Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Connected care, closer to you.
            </h2>
            <p className="mt-4 text-base leading-8 text-ink-body">
              We work with trusted medical centers to make specialist consultations and follow-up care
              easy to access.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {partnerCenters.map((center) => (
              <Card
                key={center.name}
                className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10"
              >
                <CardContent className="p-6">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Building2 className="size-5" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-ink">{center.name}</h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-brand-teal">
                    <MapPin className="size-3.5" />
                    {center.city}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{center.focus}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
            Core Clinical Standards
          </Badge>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Built on standards that put patients first.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {clinicalStandards.map((standard) => (
            <div
              key={standard.title}
              className="flex gap-4 rounded-2xl border border-line bg-card p-6 shadow-sm dark:shadow-black/10"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-ink">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-ink">{standard.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-body">{standard.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-3 text-sm font-medium text-muted-foreground">
          <Award className="size-5 text-brand" />
          Reviewed and maintained with our healthcare advisory team.
        </div>
      </section>

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl border border-line-brand/60 bg-linear-to-r from-brand-soft via-card to-teal-soft p-8 shadow-sm dark:shadow-black/10 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-brand-teal/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Ready when you are</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Take the next step toward better care.
              </h2>
              <p className="mt-3 text-base leading-8 text-ink-body">
                Explore specialists by department or reach out to our team — we&apos;re here to help.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                nativeButton={false}
                render={<Link href="/doctors" />}
                className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
              >
                Browse Specialists
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/contact" />}
                variant="outline"
                className="h-11 rounded-xl border-line-brand bg-card/70 px-6 text-ink hover:bg-accent-soft hover:text-ink"
              >
                Talk to Us
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
