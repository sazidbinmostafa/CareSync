"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  MapPin,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "@/lib/auth-client";
import type { Doctor } from "@/lib/care-data";

type BookingForm = {
  date: string;
  slot: string;
  note: string;
};

const slots = ["09:00 AM", "10:30 AM", "12:00 PM", "02:30 PM", "04:30 PM", "06:00 PM"];

export function BookingForm({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [form, setForm] = useState<BookingForm>({ date: "", slot: "", note: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.date || !form.slot) {
      toast.error("Please choose a date and time slot.");
      return;
    }
    if (!session?.user) {
      toast.error("Please sign in to continue your booking.");
      router.push("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      // Booking API (POST /appointments) will replace this once the backend is connected.
      toast.success("Slot selected! Connect the booking API to confirm your appointment.");
      router.push("/dashboard/patient?tab=appointments");
    } catch {
      toast.error("Unable to start booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start"
    >
      <Card className="rounded-3xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardContent className="p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-line-brand/60 bg-brand-soft">
              <Image
                src={doctor.image}
                alt={doctor.name}
                fill
                sizes="80px"
                unoptimized
                className="object-cover object-top"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-ink">{doctor.name}</h1>
                {doctor.verified ? <BadgeCheck className="size-5 text-teal-ink" /> : null}
              </div>
              <p className="mt-1 text-sm font-medium text-brand">{doctor.specialty}</p>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {doctor.rating} ({doctor.reviews} reviews) · {doctor.experienceYears}+ yrs
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-line pt-6 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-brand" />
              {doctor.city}
            </p>
            <p className="flex items-center gap-2">
              <CalendarClock className="size-4 text-brand-teal" />
              Next available: {doctor.nextAvailable}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-line-brand/60 bg-brand-soft/50 p-5">
            <p className="text-xs text-muted-foreground">Consultation fee</p>
            <p className="mt-1 text-2xl font-bold text-ink">৳{doctor.fee.toLocaleString()}</p>
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <CreditCard className="size-3.5 text-brand" />
              Instant payment step will be enabled with the backend.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-3xl border-line bg-card py-0 shadow-lg shadow-brand/5 dark:shadow-black/20">
        <CardContent className="p-6 sm:p-8">
          <Badge className="rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
            Book consultation
          </Badge>
          <h2 className="mt-5 text-2xl font-bold text-ink">Pick a date &amp; slot</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            Select your preferred time. You&apos;ll be asked to sign in if you haven&apos;t already.
          </p>

          <form onSubmit={handleBooking} className="mt-7 space-y-6">
            <div className="space-y-2">
              <label htmlFor="booking-date" className="text-sm font-semibold text-ink">
                Preferred date
              </label>
              <input
                id="booking-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-background/60 px-3 text-sm text-foreground outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
                required
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink">Available slots</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, slot }))}
                    className={cnSlot(form.slot === slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="booking-note" className="text-sm font-semibold text-ink">
                Notes for the doctor (optional)
              </label>
              <textarea
                id="booking-note"
                rows={3}
                value={form.note}
                onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                placeholder="Briefly describe what you'd like help with..."
                className="w-full rounded-xl border border-line bg-background/60 px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                {isPending ? "Checking session..." : session?.user ? "Signed in and ready" : "Sign-in required to confirm"}
              </p>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
              >
                <CheckCircle2 className="mr-2 size-4" />
                {isSubmitting ? "Continuing..." : "Continue to Payment"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function cnSlot(selected: boolean) {
  return [
    "h-11 rounded-xl border text-sm font-medium transition",
    selected
      ? "border-brand bg-brand text-white shadow-sm"
      : "border-line bg-background/60 text-ink hover:border-line-brand hover:bg-brand-soft",
  ].join(" ");
}

export function BookingNotFound() {
  return (
    <Card className="mx-auto max-w-lg rounded-2xl border-line bg-card py-0 shadow-sm">
      <CardContent className="p-8 text-center">
        <h1 className="text-xl font-semibold text-ink">Specialist not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">This doctor profile is not available right now.</p>
        <Button
          nativeButton={false}
          render={<Link href="/doctors" />}
          className="mt-6 rounded-xl bg-brand text-white hover:bg-brand-hover"
        >
          Browse Specialists
        </Button>
      </CardContent>
    </Card>
  );
}
