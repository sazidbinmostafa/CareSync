"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  HeartPulse,
  MapPin,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { departments, fadeUp, stagger, trustItems } from "@/components/home/home-data";

export function HeroSection() {
  const router = useRouter();
  const [specialty, setSpecialty] = useState("");
  const [city, setCity] = useState("");

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (specialty.trim()) params.set("specialty", specialty.trim());
    if (city.trim()) params.set("city", city.trim());
    const query = params.toString();
    router.push(query ? `/doctors?${query}` : "/doctors");
  };

  return (
    <section className="relative isolate bg-surface">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-brand/15 blur-3xl dark:bg-brand/10" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-brand-teal/15 blur-3xl dark:bg-brand-teal/10" />

      <div className="container relative mx-auto grid min-h-170 items-center gap-12 px-5 pb-16 pt-32 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-24 lg:pt-36">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="z-10 max-w-2xl">
          <motion.div variants={fadeUp}>
            <Badge className="mb-7 rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand shadow-sm hover:bg-accent-soft">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              Healthcare, made simpler
            </Badge>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl lg:text-[64px]"
          >
            Better care.
            <br />
            <span className="relative inline-block text-brand">Better living.</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-7 max-w-xl text-base leading-8 text-ink-body sm:text-lg">
            Your health deserves attention you can trust. Discover verified specialists, book appointments effortlessly,
            and take control of your healthcare journey with CareSync.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8">
            <form
              onSubmit={handleSearch}
              className="grid gap-3 rounded-2xl border border-line-brand/70 bg-card/90 p-3 shadow-xl shadow-brand/5 backdrop-blur dark:bg-card/80 sm:grid-cols-[1fr_1fr_auto]"
            >
              <label className="relative block">
                <Stethoscope className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Specialty or doctor"
                  list="specialty-options"
                  className="h-12 rounded-xl border-line bg-background/70 pl-10"
                  aria-label="Search by specialty"
                />
              </label>
              <label className="relative block">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-12 rounded-xl border-line bg-background/70 pl-10"
                  aria-label="Search by city"
                />
              </label>
              <Button type="submit" className="h-12 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-hover">
                <Search className="mr-2 size-4" />
                Find Care
              </Button>
              <datalist id="specialty-options">
                {departments.map((department) => (
                  <option key={department.name} value={department.name} />
                ))}
              </datalist>
            </form>
            <p className="mt-3 text-xs text-muted-foreground">
              Popular: Cardiology, Neurology, Pediatrics, Dermatology
            </p>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              size="lg"
              className="h-12 rounded-xl bg-brand px-7 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 hover:bg-brand-hover"
            >
              Find a Specialist
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/about" />}
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-line-brand bg-card px-7 text-base font-semibold text-ink hover:bg-brand-soft hover:text-ink"
            >
              Discover CareSync
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-line-brand pt-7"
          >
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-2.5">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${item.iconClassName}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="text-xs text-ink-body">{item.description}</p>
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
          <div className="absolute inset-x-8 bottom-3 top-10 rounded-[45%] bg-linear-to-br from-blue-200/80 to-teal-100/80 blur-2xl dark:from-brand/20 dark:to-brand-teal/15" />

          <div className="relative mx-auto aspect-19/20 max-w-130 overflow-hidden rounded-[42%_42%_25%_25%] border-10 border-white bg-linear-to-br from-[#DDEEFF] via-[#EAF7FF] to-[#D7F5F0] shadow-2xl shadow-blue-900/10 dark:border-[#1f2f4a] dark:from-[#14233f] dark:via-[#162a44] dark:to-[#14323a] dark:shadow-black/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(8,191,175,0.20),transparent_35%)]" />
            <Image
              src="/images/doctors/hero-doctor.png"
              alt="CareSync medical specialist"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 520px"
              className="relative z-10 object-contain object-bottom"
            />
            <div className="absolute bottom-0 left-0 right-0 z-20 h-1/4 bg-linear-to-t from-[#D8F0F5]/60 to-transparent dark:from-[#08182f]/60" />
          </div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-3 top-[22%] z-30 hidden rounded-2xl border border-white/80 bg-background/95 p-4 shadow-xl shadow-brand/10 backdrop-blur dark:border-white/10 sm:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-soft text-teal-ink">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-ink-body">Appointment booking</p>
                <p className="text-sm font-bold text-ink">Made simple</p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-teal-500" />
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 9, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -right-2 bottom-[17%] z-30 hidden max-w-55 rounded-2xl border border-white/80 bg-background/95 p-4 shadow-xl shadow-brand/10 backdrop-blur dark:border-white/10 sm:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink">Your health matters</p>
                <p className="text-xs text-ink-body">Every step of the way</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
