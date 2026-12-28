"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Accent = "blue" | "teal" | "amber" | "navy" | "rose";

const accentStyles: Record<Accent, { icon: string; ring: string; glow: string }> = {
  blue: {
    icon: "bg-[#0875F9]/10 text-[#0875F9] dark:bg-[#0875F9]/20 dark:text-blue-300",
    ring: "group-hover:border-[#0875F9]/35",
    glow: "from-[#0875F9]/10",
  },
  teal: {
    icon: "bg-teal-soft text-teal-ink",
    ring: "group-hover:border-[#08BFAF]/40",
    glow: "from-[#08BFAF]/10",
  },
  amber: {
    icon: "bg-amber-500/12 text-amber-600 dark:text-amber-300",
    ring: "group-hover:border-amber-500/35",
    glow: "from-amber-500/10",
  },
  navy: {
    icon: "bg-[#09265C]/10 text-[#09265C] dark:bg-blue-400/15 dark:text-blue-200",
    ring: "group-hover:border-[#09265C]/30 dark:group-hover:border-blue-300/30",
    glow: "from-[#09265C]/10 dark:from-blue-400/10",
  },
  rose: {
    icon: "bg-rose-500/12 text-rose-600 dark:text-rose-300",
    ring: "group-hover:border-rose-500/35",
    glow: "from-rose-500/10",
  },
};

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = "blue",
  href,
  delay = 0,
}: {
  label: string;
  value: string;
  subtext?: string;
  icon: LucideIcon;
  accent?: Accent;
  href?: string;
  delay?: number;
}) {
  const styles = accentStyles[accent];

  const inner = (
    <Card
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm transition-all duration-300 dark:shadow-black/10",
        styles.ring,
        href && "hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/5",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-linear-to-br to-transparent opacity-70 blur-2xl transition-opacity group-hover:opacity-100",
          styles.glow,
        )}
      />
      <CardContent className="relative p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", styles.icon)}>
            <Icon className="size-5" />
          </span>
        </div>
        <p className="mt-3 text-3xl font-bold tracking-tight text-[#09265C] dark:text-foreground">
          {value}
        </p>
        {subtext ? <p className="mt-2 text-xs leading-5 text-muted-foreground">{subtext}</p> : null}
      </CardContent>
    </Card>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="h-full"
    >
      {href ? (
        <Link href={href} className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </motion.div>
  );
}
