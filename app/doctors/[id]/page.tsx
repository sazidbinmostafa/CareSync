import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarClock, GraduationCap, MapPin, Star, Stethoscope } from "lucide-react";

import {
  DoctorReviewsPanel,
  SaveDoctorButton,
} from "@/components/doctors/doctor-reviews-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getDoctorById } from "@/lib/doctors-service";
import { slotService } from "@/lib/slot-service";

async function DoctorProfileLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = await getDoctorById(id);
  if (!doctor) notFound();

  let slots: Array<{ _id: string; date: string; startTime: string; endTime: string; consultationFee: number; status: string }> = [];
  try {
    slots = (await slotService.listPublicForDoctor(doctor.id, {})).slice(0, 6) as typeof slots;
  } catch {
    slots = [];
  }

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <Card className="overflow-hidden rounded-3xl border-line bg-card py-0 shadow-sm">
        <div className="relative aspect-[4/4.2] bg-linear-to-br from-brand-soft via-surface to-teal-soft">
          <Image src={doctor.image} alt={doctor.name} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover object-top" />
        </div>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-brand-soft text-brand hover:bg-brand-soft">{doctor.department}</Badge>
            {doctor.verified ? <Badge className="rounded-full bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"><BadgeCheck className="mr-1 size-3.5" />Verified</Badge> : null}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">{doctor.name}</h1>
          <p className="mt-1 text-base font-medium text-brand">{doctor.specialty}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Star className="size-4 fill-amber-400 text-amber-400" />{doctor.rating > 0 ? doctor.rating.toFixed(1) : "New"} ({doctor.reviews} reviews)</span>
            <span className="inline-flex items-center gap-1.5"><GraduationCap className="size-4" />{doctor.experienceYears}+ years experience</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{doctor.city}</span>
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <p className="text-xs text-muted-foreground">Consultation fee</p>
            <p className="text-2xl font-bold text-ink">BDT {doctor.fee.toLocaleString()}</p>
          </div>
          <div className="mt-6 space-y-3">
            <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}/book`} />} className="h-11 w-full rounded-xl bg-brand text-white hover:bg-brand-hover">
              Book Appointment
            </Button>
            <SaveDoctorButton doctorId={doctor.id} />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="rounded-3xl border-line bg-card py-0 shadow-sm">
          <CardContent className="p-6 sm:p-7">
            <h2 className="text-xl font-semibold text-ink">About this specialist</h2>
            <p className="mt-4 text-sm leading-8 text-muted-foreground">
              {doctor.bio || `${doctor.name} is a verified ${doctor.specialty.toLowerCase()} specialist at CareSync, providing patient-centered consultations and evidence-based care.`}
            </p>
            {doctor.tags.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {doctor.tags.map((tag) => <span key={tag} className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-line">{tag}</span>)}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-line bg-card py-0 shadow-sm">
          <CardContent className="p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-ink">Available slots</h2>
                <p className="mt-1 text-sm text-muted-foreground">Real-time availability from the doctor&apos;s schedule.</p>
              </div>
              <Stethoscope className="size-5 text-brand" />
            </div>
            {slots.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-line-brand bg-surface p-6 text-center">
                <CalendarClock className="mx-auto size-8 text-muted-foreground/60" />
                <p className="mt-3 text-sm font-medium text-ink">No open slots right now</p>
                <p className="mt-1 text-sm text-muted-foreground">Please check back later or browse other specialists.</p>
              </div>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {slots.map((slot) => (
                  <div key={slot._id} className="rounded-xl border border-line bg-surface p-4">
                    <p className="text-sm font-semibold text-ink">{slot.date}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{slot.startTime} - {slot.endTime}</p>
                    <p className="mt-2 text-xs font-medium text-brand">BDT {Number(slot.consultationFee || 0).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
            <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}/book`} />} variant="outline" className="mt-5 rounded-xl border-line-brand text-brand hover:bg-brand-soft">
              See all slots &amp; book
            </Button>
          </CardContent>
        </Card>

        <DoctorReviewsPanel doctorId={doctor.id} />
      </div>
    </div>
  );
}

function ProfileFallback() {
  return <div className="mt-6 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]"><div className="h-[520px] animate-pulse rounded-3xl border border-line bg-card" /><div className="space-y-6"><div className="h-56 animate-pulse rounded-3xl border border-line bg-card" /><div className="h-64 animate-pulse rounded-3xl border border-line bg-card" /></div></div>;
}

export default function DoctorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="bg-background">
      <section className="container mx-auto px-5 py-28 sm:px-8">
        <Link href="/doctors" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-brand">
          <ArrowLeft className="size-4" /> Back to specialists
        </Link>
        <Suspense fallback={<ProfileFallback />}>
          <DoctorProfileLoader params={params} />
        </Suspense>
      </section>
    </main>
  );
}
