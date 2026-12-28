"use client";

import { motion } from "motion/react";
import { Heart, MessageCircle } from "lucide-react";

export function TestimonialSection() {
  return (
    <section className="bg-card py-24 sm:py-28">
      <div className="container mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto max-w-4xl overflow-hidden rounded-4xl bg-[#09265C] px-7 py-12 text-center shadow-2xl shadow-blue-950/10 dark:bg-[#071a3a] sm:px-14 sm:py-16"
        >
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
              <MessageCircle className="h-7 w-7" />
            </div>

            <p className="mt-7 text-xs font-bold tracking-[0.2em] text-teal-300">
              THE CARESYNC EXPERIENCE
            </p>

            <h2 className="mx-auto mt-5 max-w-2xl text-2xl font-bold leading-relaxed text-white sm:text-3xl">
              “Healthcare feels better when finding the right care is simple, clear, and convenient.”
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-blue-100/75">
              We believe every patient deserves an easier way to connect with trusted healthcare
              professionals. That belief is at the heart of everything we build.
            </p>

            <div className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-white">
              <Heart className="h-4 w-4 fill-teal-400 text-teal-400" />
              CareSync — Your Health. Our Priority.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
