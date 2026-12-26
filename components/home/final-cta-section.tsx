"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Activity, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  return (
    <section className="bg-[#F4F9FF] px-5 py-20 sm:px-8 sm:py-24">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="container relative mx-auto overflow-hidden rounded-3xl bg-linear-to-r from-[#0875F9] to-[#08AFAF] px-7 py-14 shadow-xl shadow-blue-900/10 sm:px-14 sm:py-16"
      >
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border-[45px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 right-[25%] h-80 w-80 rounded-full border-[45px] border-white/10" />

        <div className="relative flex flex-col items-center justify-between gap-9 text-center lg:flex-row lg:text-left">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
              <Activity className="h-4 w-4" />
              TAKE THE FIRST STEP
            </div>

            <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
              Your health journey starts here.
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-white/85">
              Find the right specialist, choose your preferred appointment, and experience a
              simpler way to manage your healthcare.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              size="lg"
              className="h-13 rounded-xl bg-white px-7 font-bold text-[#0875F9] shadow-lg hover:bg-blue-50 hover:text-[#0875F9]"
            >
              Book an Appointment
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/contact" />}
              size="lg"
              variant="outline"
              className="h-13 rounded-xl border-white/40 bg-transparent px-7 font-semibold text-white hover:bg-white/10 hover:text-white"
            >
              Contact Us
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}