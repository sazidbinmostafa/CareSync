"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DoctorCard } from "@/components/doctors/doctor-card";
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
            <motion.div key={doctor.id} variants={fadeUp} className="h-full">
              <DoctorCard doctor={doctor} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
