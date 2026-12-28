"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, Clock3, MapPin, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fadeUp, stagger } from "@/components/home/home-data";
import type { Doctor } from "@/lib/care-data";

export function FeaturedDoctorsSection({ doctors }: { doctors: Doctor[] }) {
  if (doctors.length === 0) return null;

  return (
    <section className="bg-background py-24 sm:py-28">
      <div className="container mx-auto px-5 sm:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <motion.div variants={fadeUp}>
              <Badge className="rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
                FEATURED SPECIALISTS
              </Badge>
            </motion.div>
            <motion.h2 variants={fadeUp} className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Top-rated doctors, <span className="text-brand">ready to help.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-5 text-base leading-8 text-ink-body">
              Meet verified medical specialists trusted by patients. Browse profiles, compare availability, and book with
              confidence.
            </motion.p>
          </div>
          <motion.div variants={fadeUp}>
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              variant="outline"
              className="h-11 rounded-xl border-line-brand bg-card px-6 font-semibold text-brand hover:bg-brand-soft hover:text-brand"
            >
              View All Doctors
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {doctors.slice(0, 3).map((doctor) => (
            <motion.div key={doctor.id} variants={fadeUp} whileHover={{ y: -6 }} transition={{ duration: 0.25 }}>
              <Card className="group h-full overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm transition-all hover:border-line-brand hover:shadow-xl hover:shadow-brand/5 dark:shadow-black/10">
                <CardContent className="p-0">
                  <div className="flex items-start gap-4 border-b border-line bg-surface/70 p-5">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-line-brand/60 bg-linear-to-br from-brand-soft to-teal-soft">
                      <Image src={doctor.image} alt={doctor.name} fill sizes="80px" className="object-cover object-top" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="truncate text-lg font-semibold text-ink">{doctor.name}</h3>
                          <p className="mt-1 text-sm font-medium text-brand">{doctor.specialty}</p>
                        </div>
                        {doctor.verified ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal-ink">
                            <BadgeCheck className="size-3.5" />
                            Verified
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-foreground">{doctor.rating}</span> ({doctor.reviews})
                        </span>
                        <span>{doctor.experienceYears}+ yrs exp.</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-brand" />
                        {doctor.city}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="size-4 text-brand-teal" />
                        {doctor.nextAvailable}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Consultation fee</p>
                        <p className="text-lg font-bold text-ink">৳{doctor.fee.toLocaleString()}</p>
                      </div>
                      <Button
                        nativeButton={false}
                        render={<Link href={`/doctors/${encodeURIComponent(doctor.id)}/book`} />}
                        className="h-10 rounded-xl bg-brand px-5 text-white hover:bg-brand-hover"
                      >
                        Book Now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
