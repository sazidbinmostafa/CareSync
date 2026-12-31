"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Brain, BrainCircuit, ChevronRight, Eye, HeartPulse, Stethoscope } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fadeUp, stagger } from "@/components/home/home-data";
import { departmentService } from "@/lib/department-service";
import type { Department } from "@/types/department";

const icons = [Brain, HeartPulse, BrainCircuit, Stethoscope, Eye, HeartPulse];
const colors = [
  "bg-brand-soft text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
  "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
  "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  "bg-teal-soft text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
];

export function DepartmentsSection() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    departmentService.listPublic({ limit: 6, page: 1 })
      .then((res) => { if (active) setDepartments((res.departments || []).filter((d) => d.isActive !== false).slice(0, 6)); })
      .catch(() => { if (active) setDepartments([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="bg-card py-24 sm:py-28">
      <div className="container mx-auto px-5 sm:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} variants={stagger} className="mx-auto mb-14 max-w-2xl text-center">
          <motion.div variants={fadeUp}>
            <Badge className="rounded-full bg-teal-soft px-4 py-2 text-xs font-semibold text-teal-ink hover:bg-teal-soft">EXPLORE SPECIALTIES</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Find the right care for <span className="text-brand">your needs.</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-5 text-base leading-7 text-ink-body">
            Explore active medical departments and connect with verified specialists available on CareSync.
          </motion.p>
        </motion.div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />)}</div>
        ) : departments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-brand bg-surface p-10 text-center">
            <p className="text-base font-semibold text-ink">No departments available yet</p>
            <p className="mt-2 text-sm text-muted-foreground">Departments will appear here once an administrator adds them.</p>
          </div>
        ) : (
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department, index) => {
              const Icon = icons[index % icons.length];
              return (
                <motion.div key={department.id} variants={fadeUp} whileHover={{ y: -7 }} transition={{ duration: 0.25 }}>
                  <Link href={`/doctors?department=${encodeURIComponent(department.name)}`} className="group block h-full">
                    <Card className="h-full rounded-2xl border border-line bg-card py-0 shadow-sm transition-all duration-300 group-hover:border-line-brand group-hover:shadow-xl group-hover:shadow-brand/5 dark:shadow-black/10">
                      <CardContent className="flex items-center gap-5 p-6">
                        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${colors[index % colors.length]} transition-transform duration-300 group-hover:scale-110`}>
                          <Icon className="h-7 w-7" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-ink transition-colors group-hover:text-brand">{department.name}</h3>
                          <p className="mt-1 text-sm text-ink-body line-clamp-2">{department.description || "Specialized medical care."}</p>
                          <p className="mt-3 text-xs font-medium text-brand">Explore specialists</p>
                        </div>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-soft text-muted-foreground/80 transition-all group-hover:bg-brand-soft group-hover:text-brand">
                          <ArrowUpRight className="h-5 w-5" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        <div className="mt-10 text-center">
          <Button nativeButton={false} render={<Link href="/departments" />} variant="outline" className="h-12 rounded-xl border-line-brand px-6 font-semibold text-brand hover:bg-brand-soft hover:text-brand">
            Explore All Departments
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
