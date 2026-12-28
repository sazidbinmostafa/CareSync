"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { departments, fadeUp, stagger } from "@/components/home/home-data";

export function DepartmentsSection() {
  return (
    <section className="bg-card py-24 sm:py-28">
      <div className="container mx-auto px-5 sm:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={stagger}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <motion.div variants={fadeUp}>
            <Badge className="rounded-full bg-teal-soft px-4 py-2 text-xs font-semibold text-teal-ink hover:bg-teal-soft">
              EXPLORE SPECIALTIES
            </Badge>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
          >
            Find the right care for <span className="text-brand">your needs.</span>
          </motion.h2>

          <motion.p variants={fadeUp} className="mt-5 text-base leading-7 text-ink-body">
            From routine checkups to specialized treatment, explore medical departments and
            connect with the right healthcare professional.
          </motion.p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {departments.map((department) => {
            const Icon = department.icon;

            return (
              <motion.div
                key={department.name}
                variants={fadeUp}
                whileHover={{ y: -7 }}
                transition={{ duration: 0.25 }}
              >
                <Link
                  href={`/doctors?specialty=${encodeURIComponent(department.name)}`}
                  className="group block h-full"
                >
                  <Card className="h-full rounded-2xl border border-line bg-card py-0 shadow-sm transition-all duration-300 group-hover:border-line-brand group-hover:shadow-xl group-hover:shadow-brand/5 dark:shadow-black/10">
                    <CardContent className="flex items-center gap-5 p-6">
                      <div
                        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${department.color} transition-transform duration-300 group-hover:scale-110`}
                      >
                        <Icon className="h-7 w-7" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-ink transition-colors group-hover:text-brand">
                          {department.name}
                        </h3>
                        <p className="mt-1 text-sm text-ink-body">{department.description}</p>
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

        <div className="mt-10 text-center">
          <Button
            nativeButton={false}
            render={<Link href="/departments" />}
            variant="outline"
            className="h-12 rounded-xl border-line-brand px-6 font-semibold text-brand hover:bg-brand-soft hover:text-brand"
          >
            Explore All Departments
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}