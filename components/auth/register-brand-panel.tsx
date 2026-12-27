"use client";

import { motion } from "motion/react";
import { HeartPulse } from "lucide-react";

import { brandHighlights } from "@/components/auth/register-data";

export function RegisterBrandPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -35 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="hidden h-full lg:flex"
    >
      <div className="relative flex h-full w-full flex-col justify-between gap-10 overflow-hidden rounded-8 bg-[#09265C] p-8 text-white shadow-2xl shadow-blue-950/15 xl:p-10 rounded-xl">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border-8.75 border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full border-8.75 border-teal-400/10" />
        <div className="pointer-events-none absolute -bottom-32 right-0 size-80 rounded-full bg-[#0875F9]/20 blur-3xl" />

        <div className="relative z-10">
          <div className="mb-10 flex size-14 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
            <HeartPulse className="size-8" />
          </div>

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">
            Welcome to CareSync
          </p>

          <h1 className="max-w-md text-4xl font-bold leading-[1.2] tracking-tight xl:text-5xl">
            Your health journey starts with the right connection.
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-blue-100/75">
            Discover trusted specialists, book consultations, and take control of your
            healthcare experience — all in one place.
          </p>
        </div>

        <div className="relative z-10 space-y-5">
          {brandHighlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + index * 0.12 }}
                className="flex items-center gap-4"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-teal-300">
                  <Icon className="size-5" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1 text-xs text-blue-100/60">{item.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="relative z-10 border-t border-white/10 pt-6">
          <p className="text-sm font-medium text-blue-100/70">
            CareSync — Your Health. Our Priority.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
