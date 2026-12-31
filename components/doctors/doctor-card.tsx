"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { BadgeCheck, Clock3, MapPin, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Doctor } from "@/lib/care-data";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.25, ease: "easeOut" }} className="h-full">
      <Card className="group h-full overflow-hidden rounded-3xl border-line bg-card py-0 shadow-sm transition-all duration-300 hover:border-line-brand hover:shadow-xl hover:shadow-brand/10 dark:shadow-black/10">
        <CardContent className="p-0">
          <div className="relative aspect-[4/3.8] overflow-hidden bg-linear-to-br from-brand-soft via-surface to-teal-soft">
            <Image src={doctor.image} alt={doctor.name} fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/20 to-transparent" />
            {doctor.verified ? (
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#0875F9] px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-blue-900/20">
                <BadgeCheck className="size-3.5" /> Verified
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 p-5">
            <div>
              <h3 className="text-[1.35rem] font-bold leading-tight tracking-tight text-[#09265C] dark:text-foreground">
                <Link href={`/doctors/${encodeURIComponent(doctor.id)}`} className="hover:text-brand">{doctor.name}</Link>
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[#0875F9] dark:text-blue-300">{doctor.specialty}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  {doctor.rating > 0 ? doctor.rating.toFixed(1) : "New"}
                </span>
                <span className="text-muted-foreground">({doctor.reviews} reviews)</span>
                <span className="text-muted-foreground/60">•</span>
                <span className="text-muted-foreground">{doctor.experienceYears}+ Years Exp.</span>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2.5"><MapPin className="size-4 shrink-0 text-muted-foreground/80" /><span className="truncate">{doctor.city}</span></p>
              <p className="flex items-center gap-2.5"><Clock3 className="size-4 shrink-0 text-[#08BFAF]" /><span>Next Available: <span className="font-medium text-teal-700 dark:text-teal-300">{doctor.nextAvailable || "See available slots"}</span></span></p>
            </div>

            <div className="mt-1 flex items-center justify-between gap-4 border-t border-line pt-4">
              <p className="text-2xl font-bold tracking-tight text-[#09265C] dark:text-foreground">BDT {doctor.fee.toLocaleString()}</p>
              <div className="flex gap-2">
                <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}`} />} variant="outline" className="h-11 rounded-xl border-line px-4 text-sm font-semibold">Profile</Button>
                <Button nativeButton={false} render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}/book`} />} className="h-11 rounded-xl bg-[#0875F9] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0666dd]">Book Now</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
