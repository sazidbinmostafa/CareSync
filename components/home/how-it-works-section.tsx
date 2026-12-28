"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fadeUp, stagger, steps } from "@/components/home/home-data";

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 overflow-hidden bg-surface pb-24 sm:pb-28">
      <div className="pointer-events-none absolute -right-32 top-0 h-80 w-80 rounded-full bg-teal-100/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-blue-100/10 blur-3xl" />

      <div className="container relative mx-auto px-5 sm:px-8">
        <h1 className="my-14 text-3xl font-bold tracking-tight text-ink sm:text-4xl text-center">
            How It <span className="text-brand">works!</span></h1>
        <div className="grid items-center gap-16 lg:grid-cols-[0.8fr_1.2fr]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp}>
              <Badge className="rounded-full bg-card px-4 py-2 text-xs font-semibold text-brand shadow-sm hover:bg-accent-soft">
                SIMPLE &amp; CONVENIENT
              </Badge>
            </motion.div>

            <motion.h2
              variants={fadeUp}
              className="mt-6 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl"
            >
              Your healthcare journey, <span className="text-brand">made effortless.</span>
            </motion.h2>

            <motion.p variants={fadeUp} className="mt-6 max-w-lg leading-8 text-ink-body">
              Getting the care you need should not be complicated. CareSync brings specialist discovery, slot selection, secure payment, and consultation together in one simple experience.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8">
              <Button
                nativeButton={false}
                render={<Link href="/doctors" />}
                size="lg"
                className="h-12 rounded-xl bg-brand px-6 font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-brand-hover"
              >
                Find a Doctor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="relative"
          >
            <div className="absolute bottom-10 left-8 top-10 hidden w-px border-l-2 border-dashed border-line-brand sm:block" />

            <div className="space-y-5">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <motion.div
                    key={step.number}
                    variants={fadeUp}
                    whileHover={{ x: 5 }}
                    className="relative flex gap-5 rounded-2xl border border-white bg-card p-5 shadow-sm transition-shadow hover:shadow-lg hover:shadow-blue-900/5 sm:gap-6 sm:p-6"
                  >
                    <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <Icon className="h-6 w-6" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-3">
                        <span className="text-xs font-bold tracking-widest text-teal-500">
                          STEP {step.number}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink-body">{step.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}