"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fadeUp, stagger } from "@/components/home/home-data";
import { getPublicStats, getRecentPublicReviews, type PublicReview, type PublicStats } from "@/lib/public-service";

type Metric = { value: string; label: string };

function buildMetrics(stats: PublicStats | null): Metric[] {
  if (!stats) {
    return [
      { value: "—", label: "Active departments" },
      { value: "—", label: "Verified specialists" },
      { value: "—", label: "Appointments booked" },
      { value: "—", label: "Patient reviews" },
    ];
  }
  return [
    { value: String(stats.activeDepartments), label: "Active departments" },
    { value: String(stats.approvedDoctors), label: "Verified specialists" },
    { value: String(stats.totalAppointments), label: "Appointments booked" },
    { value: stats.totalReviews > 0 ? `${stats.averageRating.toFixed(1)}/5` : "New", label: stats.totalReviews > 0 ? `Average from ${stats.totalReviews} reviews` : "Patient reviews" },
  ];
}

export function TrustMetricsSection() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      const [s, r] = await Promise.all([getPublicStats(), getRecentPublicReviews(6)]);
      if (!active) return;
      setStats(s);
      setReviews(r);
    })();
    return () => { active = false; };
  }, []);

  const metrics = buildMetrics(stats);
  const total = reviews.length;
  const active = reviews[index] ?? null;
  const go = (dir: 1 | -1) => { if (!total) return; setIndex((prev) => (prev + dir + total) % total); };

  return (
    <section className="bg-surface py-24 sm:py-28">
      <div className="container mx-auto px-5 sm:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger} className="mx-auto max-w-2xl text-center">
          <motion.div variants={fadeUp}>
            <Badge className="rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand hover:bg-accent-soft">TRUSTED BY PATIENTS</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Care people can <span className="text-brand">count on.</span></motion.h2>
          <motion.p variants={fadeUp} className="mt-5 text-base leading-8 text-ink-body">Real platform numbers and real patient feedback from verified CareSync consultations.</motion.p>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <motion.div key={metric.label} variants={fadeUp} className="rounded-2xl border border-line bg-card p-6 text-center shadow-sm dark:shadow-black/10">
              <p className="text-3xl font-bold tracking-tight text-brand">{metric.value}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{metric.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="mx-auto mt-12 max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-card p-8 shadow-lg shadow-brand/5 dark:shadow-black/20 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-brand-teal/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Quote className="size-5" /></div>
                {total > 1 ? (
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" aria-label="Previous review" onClick={() => go(-1)} className="rounded-full border-line bg-card text-ink hover:bg-accent-soft hover:text-ink"><ChevronLeft className="size-4" /></Button>
                    <Button variant="outline" size="icon" aria-label="Next review" onClick={() => go(1)} className="rounded-full border-line bg-card text-ink hover:bg-accent-soft hover:text-ink"><ChevronRight className="size-4" /></Button>
                  </div>
                ) : null}
              </div>

              <div className="mt-8 min-h-44">
                {active ? (
                  <AnimatePresence mode="wait">
                    <motion.div key={active.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28 }}>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`size-4 ${i < active.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                        ))}
                      </div>
                      <p className="mt-5 text-xl font-medium leading-9 text-ink sm:text-2xl">“{active.comment}”</p>
                      <div className="mt-8 flex items-center gap-4">
                        <div className="flex size-12 items-center justify-center rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-sm font-semibold text-white">
                          {(active.patient?.name || "P").slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-ink">{active.patient?.name || "Patient"}</p>
                          <p className="text-sm text-muted-foreground">{active.doctor?.fullName ? `Review for ${active.doctor.fullName}` : "Verified patient review"}</p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="py-8">
                    <p className="text-xl font-medium leading-9 text-ink sm:text-2xl">No public reviews yet.</p>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">Once patients complete appointments and leave feedback, their verified reviews will appear here automatically.</p>
                  </div>
                )}
              </div>

              {total > 1 ? (
                <div className="mt-6 flex items-center gap-2">
                  {reviews.map((item, i) => (
                    <button key={item.id} type="button" aria-label={`Go to review ${i + 1}`} onClick={() => setIndex(i)} className={`h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-brand" : "w-2.5 bg-line-brand hover:bg-brand/40"}`} />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
