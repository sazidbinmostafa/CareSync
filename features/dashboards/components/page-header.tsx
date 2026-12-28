"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/badge";

export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
    >
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>
          {badge}
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#09265C] dark:text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-body sm:text-base">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </motion.div>
  );
}

export function VerifiedBadge() {
  return (
    <Badge className="rounded-full border border-[#08BFAF]/30 bg-teal-soft px-3 py-1 text-xs font-semibold text-teal-ink hover:bg-teal-soft">
      Verified Doctor
    </Badge>
  );
}
