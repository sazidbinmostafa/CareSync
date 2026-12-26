"use client";

import { motion } from "motion/react";
import { features } from "@/components/home/home-data";

export function FeaturesStrip() {
  return (
    <section className="relative z-20 border-y border-blue-50 bg-white">
      <div className="container mx-auto grid gap-7 px-5 py-9 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:gap-5 lg:py-10">
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EEF6FF] text-[#0875F9]">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#09265C]">{feature.title}</h3>
                <p className="mt-1 text-xs leading-5 text-[#58768D]">{feature.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}