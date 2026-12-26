"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  HeartPulse,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fadeUp, stagger, trustItems } from "@/components/home/home-data";

export function HeroSection() {
  return (
    <section className="relative isolate bg-[#F4F9FF]">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl" />

      <div className="container relative mx-auto grid min-h-170 items-center gap-12 px-5 pb-16 pt-32 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-24 lg:pt-36">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="z-10 max-w-2xl"
        >
          <motion.div variants={fadeUp}>
            <Badge className="mb-7 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-semibold text-[#0875F9] shadow-sm hover:bg-white">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              Healthcare, made simpler
            </Badge>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl font-bold leading-[1.15] tracking-tight text-[#09265C] sm:text-5xl lg:text-[64px]"
          >
            Better care.
            <br />
            <span className="relative inline-block text-[#0875F9]">
              Better living.
              <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#08BFAF]/25" />
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-xl text-base leading-8 text-[#58768D] sm:text-lg"
          >
            Your health deserves attention you can trust. Discover verified
            specialists, book appointments effortlessly, and take control of
            your healthcare journey with CareSync.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              size="lg"
              className="h-13 rounded-xl bg-[#0875F9] px-7 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-1 hover:bg-[#0666DD]"
            >
              Find a Specialist
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/about" />}
              size="lg"
              variant="outline"
              className="h-13 rounded-xl border-blue-200 bg-white px-7 text-base font-semibold text-[#09265C] hover:border-blue-300 hover:bg-blue-50 hover:text-[#09265C]"
            >
              Discover CareSync
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-blue-100 pt-7"
          >
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-2.5">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${item.iconClassName}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#09265C]">{item.title}</p>
                    <p className="text-xs text-[#58768D]">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, x: 25 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-142.5"
        >
          <div className="absolute inset-x-8 bottom-3 top-10 rounded-[45%] bg-linear-to-br from-blue-200/80 to-teal-100/80 blur-2xl" />

          <div className="relative mx-auto aspect-19/20 max-w-130 overflow-hidden rounded-[42%_42%_25%_25%] border-10 border-white bg-linear-to-br from-[#DDEEFF] via-[#EAF7FF] to-[#D7F5F0] shadow-2xl shadow-blue-900/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(8,191,175,0.20),transparent_35%)]" />

            <Image
              src="/images/doctors/hero-doctor.svg"
              alt="CareSync medical specialist"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 520px"
              className="relative z-10 object-contain object-bottom"
            />

            <div className="absolute bottom-0 left-0 right-0 z-20 h-1/4 bg-linear-to-t from-[#D8F0F5]/60 to-transparent" />
          </div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-3 top-[22%] z-30 hidden rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xl shadow-blue-900/10 backdrop-blur sm:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-[#58768D]">Appointment booking</p>
                <p className="text-sm font-bold text-[#09265C]">Made simple</p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-teal-500" />
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 9, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -right-2 bottom-[17%] z-30 hidden max-w-55 rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xl shadow-blue-900/10 backdrop-blur sm:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#0875F9]">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#09265C]">Your health matters</p>
                <p className="text-xs text-[#58768D]">Every step of the way</p>
              </div>
            </div>
          </motion.div>

          <div className="absolute -bottom-5 left-[20%] -z-10 h-24 w-24 rounded-full bg-teal-200/50 blur-2xl" />
        </motion.div>
      </div>
    </section>
  );
}