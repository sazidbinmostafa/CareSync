"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, HeartPulse } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  footerBottomLinks,
  footerHighlights,
  footerLinkGroups,
} from "@/components/layout/footer-data";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export default function Footer({ year }: { year: number }) {
  return (
    <footer className="relative overflow-hidden bg-[#071F49] text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl sm:h-112 sm:w-md" />
      <div className="pointer-events-none absolute -bottom-48 left-[20%] h-80 w-80 rounded-full bg-teal-400/10 blur-3xl sm:h-96 sm:w-96" />

      <div className="container relative mx-auto px-5 sm:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid gap-12 border-b border-white/10 py-16 sm:py-20 lg:grid-cols-[1.4fr_1fr_1fr_1fr]"
        >
          <motion.div variants={itemVariants}>
            <Link
              href="/"
              aria-label="CareSync home"
              className="inline-flex items-center rounded-xl px-3 py-2 transition-transform hover:scale-[1.02]"
            >
              <Image
                src="/logo/CareSync.png"
                alt="CareSync"
                width={170}
                height={54}
                className="h-11 w-auto object-contain"
              />
              <h3 className="text-white text-2xl font-bold">Care<span className="text-[#08BFAF]">Sync</span></h3>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-blue-100/70">
              Making healthcare more accessible, connected, and convenient. Find trusted
              specialists and manage your healthcare journey with confidence.
            </p>

            <div className="mt-7 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/10 text-teal-300">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Your Health. Our Priority.</p>
                <p className="mt-1 text-xs text-blue-100/50">Better care starts here.</p>
              </div>
            </div>
          </motion.div>

          <div className="grid gap-12 border-b border-white/10 py-16 sm:py-20 sm:grid-cols-2 d:grid-cols-3">
            {footerLinkGroups.map((group) => (
              <motion.div key={group.title} variants={itemVariants}>
                <h3 className="mb-6 text-sm font-bold tracking-wide text-white">{group.title}</h3>
                <ul className="space-y-4">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-2 text-sm text-blue-100/65 transition-colors hover:text-teal-300"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 -translate-y-0.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>

                {group.title === "Support & Information" ? (
                  <Button
                    nativeButton={false}
                    render={<Link href="/contact" />}
                    variant="link"
                    className="mt-7 h-auto justify-start gap-2 px-0 text-sm font-semibold text-teal-300 no-underline hover:text-teal-200 hover:no-underline"
                  >
                    Need help?
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : null}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="grid gap-5 border-b border-white/10 py-8 sm:grid-cols-3">
          {footerHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.text} className="flex items-center gap-3">
                <Icon className="h-5 w-5 shrink-0 text-teal-300" />
                <p className="text-xs leading-5 text-blue-100/65">{item.text}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-center justify-between gap-5 py-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-blue-100/50">
            � {year} CareSync. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5">
            {footerBottomLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="text-xs text-blue-100/50 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-100/70 transition-colors hover:text-teal-300"
            >
              Made with
              <HeartPulse className="h-3.5 w-3.5 text-teal-300" />
              for better healthcare
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}