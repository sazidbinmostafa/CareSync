"use client";

import Link from "next/link";
import { Heart, MapPin, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePatientDashboard } from "@/features/dashboards/patient/context/patient-dashboard-context";

export default function PatientSavedDoctorsPage() {
  const { savedDoctors, loading, error, removeSavedDoctor, refreshDashboard } = usePatientDashboard();

  return (
    <div>
      <div className="space-y-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Patient Dashboard</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Saved Specialists</h1>
            <p className="mt-2 text-sm text-muted-foreground">Your bookmarked doctors, stored in your CareSync account.</p>
          </div>
          <div className="flex gap-2">
            <Button nativeButton={false} render={<Link href="/doctors" />} variant="outline" className="rounded-xl border-line"><Search className="mr-2 size-4" />Find doctors</Button>
            <Button variant="outline" className="rounded-xl border-line" onClick={() => void refreshDashboard()}>Refresh</Button>
          </div>
        </div>

        {error ? <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div> : null}
        {loading ? <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:3}).map((_,i)=><div key={i} className="h-44 animate-pulse rounded-2xl border border-line bg-card" />)}</div> : null}

        {!loading && savedDoctors.length === 0 ? (
          <Card className="mt-6 rounded-2xl border-dashed border-line-brand bg-surface py-0"><CardContent className="p-10 text-center"><Heart className="mx-auto size-8 text-muted-foreground/60" /><p className="mt-3 font-semibold text-ink">No saved specialists yet</p><p className="mt-1 text-sm text-muted-foreground">Save a doctor from their profile to find them quickly later.</p><Button nativeButton={false} render={<Link href="/doctors" />} className="mt-5 rounded-xl bg-brand text-white hover:bg-brand-hover">Browse specialists</Button></CardContent></Card>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {savedDoctors.map((doctor) => (
            <Card key={doctor.id} className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold text-ink">{doctor.name || "Doctor"}</p>
                    <p className="mt-1 text-sm text-brand">{doctor.specialty || "Specialist"}</p>
                  </div>
                  <button type="button" aria-label="Remove saved doctor" onClick={() => void removeSavedDoctor(doctor.id)} className="rounded-lg p-2 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600">
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><MapPin className="size-4" />{doctor.location || "Location not specified"}</p>
                  <p>Experience: {doctor.experience ? `${doctor.experience}+ years` : "Not specified"}</p>
                  <p>Fee: BDT {Number(doctor.consultationFee || 0).toLocaleString()}</p>
                </div>
                <div className="mt-5 flex gap-2">
                  <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}`} />} variant="outline" className="flex-1 rounded-xl border-line">Profile</Button>
                  <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}/book`} />} className="flex-1 rounded-xl bg-brand text-white hover:bg-brand-hover">Book</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
