
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  BadgeCheck,
  CalendarClock,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "@/lib/auth-client";
import type { Doctor } from "@/lib/care-data";
import { createAppointment } from "@/lib/appointment-service";
import { initiatePayment } from "@/lib/payment-service";
import { slotService, type SlotDto } from "@/lib/slot-service";

function formatSlot(slot: SlotDto) {
  return `${slot.startTime} - ${slot.endTime}`;
}

export function BookingForm({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [slots, setSlots] = useState<SlotDto[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedSlot = useMemo(
    () =>
      slots.find(
        (slot) => String(slot._id ?? slot.id) === selectedSlotId,
      ) ?? null,
    [slots, selectedSlotId],
  );

  // Load available slots for the selected doctor.
  useEffect(() => {
    let active = true;

    async function loadSlots() {
      try {
        const response = await slotService.listPublicForDoctor(
          doctor.id,
          {},
        );

        if (!active) return;

        const available = response.filter(
          (slot) => slot.status === "available",
        );

        setSlots(available);
        setSlotsError(null);

        setSelectedSlotId((previous) =>
          previous &&
          available.some(
            (slot) => String(slot._id ?? slot.id) === previous,
          )
            ? previous
            : "",
        );
      } catch (error) {
        if (!active) return;

        setSlotsError(
          error instanceof Error
            ? error.message
            : "Unable to load available slots.",
        );
      } finally {
        if (active) {
          setSlotsLoading(false);
        }
      }
    }

    loadSlots();

    return () => {
      active = false;
    };
  }, [doctor.id]);

  // Create appointment and immediately initiate payment.
  const handleBooking = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!selectedSlotId) {
      toast.error("Please select an available slot.");
      return;
    }

    if (!session?.user) {
      toast.error("Please sign in as a patient to book this slot.");

      router.push(
        `/login?next=${encodeURIComponent(
          `/doctors/${doctor.id}/book`,
        )}`,
      );

      return;
    }

    if (
      (session.user as { role?: string }).role !== "patient"
    ) {
      toast.error("Only patient accounts can book appointments.");
      return;
    }

    setIsSubmitting(true);

    let appointmentCreated = false;

    try {
      // Step 1: Create appointment.
      const appointment = await createAppointment({
        slotId: selectedSlotId,
        reason: reason.trim() || undefined,
      });

      appointmentCreated = true;

      toast.success("Appointment created. Redirecting to payment...");

      // Step 2: Initiate payment automatically.
      const paymentSession = await initiatePayment(appointment.id);

      // Step 3: Redirect to the payment gateway.
      if (!paymentSession.gatewayPageUrl) {
        throw new Error(
          "Payment gateway did not return a checkout URL.",
        );
      }

      window.location.href = paymentSession.gatewayPageUrl;
    } catch (error) {
      if (appointmentCreated) {
        toast.error(
          "Appointment created, but payment could not be started. Please try again from your appointments.",
        );

        router.push("/dashboard/patient/appointments");
      } else {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to book this slot.",
        );

        // Refresh slots in case of collision or stale availability.
        try {
          const refreshed =
            await slotService.listPublicForDoctor(doctor.id, {});

          setSlots(
            refreshed.filter(
              (slot) => slot.status === "available",
            ),
          );
        } catch {
          // Ignore slot refresh errors.
        }
      }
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
      {/* Doctor Information Card */}
      <Card className="overflow-hidden rounded-3xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardContent className="p-0">
          <div className="relative aspect-[4/3.8] overflow-hidden bg-linear-to-br from-brand-soft via-surface to-teal-soft">
            <Image
              src={doctor.image}
              alt={doctor.name}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-top"
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/20 to-transparent" />

            {doctor.verified ? (
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#0875F9] px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-blue-900/20">
                <BadgeCheck className="size-3.5" />
                Verified
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 p-5 sm:p-6">
            <div>
              <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-[#09265C] dark:text-foreground">
                {doctor.name}
              </h1>

              <p className="mt-1.5 text-sm font-medium text-[#0875F9] dark:text-blue-300">
                {doctor.specialty}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  {doctor.rating > 0
                    ? doctor.rating.toFixed(1)
                    : "New"}
                </span>

                <span className="text-muted-foreground">
                  ({doctor.reviews} reviews)
                </span>

                <span className="text-muted-foreground/60">
                  •
                </span>

                <span className="text-muted-foreground">
                  {doctor.experienceYears}+ Years Exp.
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-muted-foreground/80" />
                <span className="truncate">{doctor.city}</span>
              </p>

              <p className="flex items-center gap-2.5">
                <CalendarClock className="size-4 shrink-0 text-[#08BFAF]" />
                <span>
                  Choose a real slot from the {"doctor's"} live schedule
                </span>
              </p>
            </div>

            {/* Consultation Fee */}
            <div className="mt-1 flex items-center justify-between gap-4 border-t border-line pt-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  Consultation fee
                </p>

                <p className="text-2xl font-bold tracking-tight text-[#09265C] dark:text-foreground">
                  BDT {doctor.fee.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Booking Card */}
      <Card className="rounded-3xl border-line bg-card py-0 shadow-lg shadow-brand/5 dark:shadow-black/20">
        <CardContent className="p-6 sm:p-8">
          <Badge className="rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
            Book consultation
          </Badge>

          <h2 className="mt-5 text-2xl font-bold text-ink">
            Choose an available slot
          </h2>

          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            Select your preferred appointment time. After booking,
            you will be redirected to the secure payment gateway.
          </p>

          <form
            onSubmit={handleBooking}
            className="mt-7 space-y-6"
          >
            {/* Available Slots */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink">
                  Available slots
                </p>

                <button
                  type="button"
                  onClick={async () => {
                    setSlotsLoading(true);

                    try {
                      const response =
                        await slotService.listPublicForDoctor(
                          doctor.id,
                          {},
                        );

                      setSlots(
                        response.filter(
                          (slot) => slot.status === "available",
                        ),
                      );

                      setSlotsError(null);
                    } catch (error) {
                      setSlotsError(
                        error instanceof Error
                          ? error.message
                          : "Unable to refresh slots.",
                      );
                    } finally {
                      setSlotsLoading(false);
                    }
                  }}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Refresh
                </button>
              </div>

              {slotsLoading ? (
                <div className="flex items-center gap-2 rounded-xl border border-line bg-background/60 px-4 py-4 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading live slots...
                </div>
              ) : slotsError ? (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-4 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{slotsError}</span>
                </div>
              ) : slots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line-brand bg-surface px-4 py-6 text-center text-sm text-muted-foreground">
                  No available slots right now. Please check back
                  later.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {slots.map((slot) => {
                    const id = String(slot._id ?? slot.id);
                    const selected = selectedSlotId === id;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedSlotId(id)}
                        className={[
                          "rounded-xl border px-3 py-3 text-left transition",
                          selected
                            ? "border-brand bg-brand text-white shadow-sm"
                            : "border-line bg-background/60 text-ink hover:border-line-brand hover:bg-brand-soft",
                        ].join(" ")}
                      >
                        <p className="text-sm font-semibold">
                          {slot.date}
                        </p>

                        <p
                          className={`mt-1 text-xs ${
                            selected
                              ? "text-white/85"
                              : "text-muted-foreground"
                          }`}
                        >
                          {formatSlot(slot)}
                        </p>

                        <p
                          className={`mt-2 text-xs font-medium ${
                            selected
                              ? "text-white"
                              : "text-brand"
                          }`}
                        >
                          BDT{" "}
                          {Number(
                            slot.consultationFee ?? doctor.fee ?? 0,
                          ).toLocaleString()}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Consultation Mode */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink">
                Consultation mode
              </p>

              <div className="rounded-xl border border-line bg-background/60 px-3 py-2.5 text-sm text-muted-foreground">
                {selectedSlot
                  ? selectedSlot.consultationMode === "online"
                    ? "Online consultation (determined by this slot)"
                    : "In-person consultation (determined by this slot)"
                  : "Selected automatically from the slot you choose"}
              </div>
            </div>

            {/* Reason / Notes */}
            <div className="space-y-2">
              <label
                htmlFor="booking-note"
                className="text-sm font-semibold text-ink"
              >
                Reason / notes (optional)
              </label>

              <textarea
                id="booking-note"
                rows={3}
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Briefly describe what you'd like help with..."
                className="w-full rounded-xl border border-line bg-background/60 px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
              />
            </div>

            {/* Booking Information */}
            <div className="rounded-2xl border border-line bg-background/40 p-4 text-xs leading-6 text-muted-foreground">
              <p className="flex items-center gap-2 font-medium text-ink">
                <ShieldCheck className="size-4 text-brand" />
                Before you confirm
              </p>

              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  Your appointment will be created before payment.
                </li>
                <li>
                  You will be redirected to the secure payment
                  gateway automatically.
                </li>
                <li>
                  Your payment must be verified before the booking
                  is considered paid.
                </li>
              </ul>
            </div>

            {/* Submit */}
            <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                {isPending
                  ? "Checking session..."
                  : session?.user
                    ? `Signed in as ${
                        (session.user as { name?: string }).name ||
                        "patient"
                      }`
                    : "Sign-in required to book an appointment"}
              </p>

              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  slotsLoading ||
                  !selectedSlotId
                }
                className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2 size-4" />
                )}

                {isSubmitting
                  ? "Redirecting to Payment..."
                  : "Book Now & Pay"}
              </Button>
            </div>

            {selectedSlot ? (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedSlot.date} at{" "}
                {formatSlot(selectedSlot)} (BDT{" "}
                {Number(
                  selectedSlot.consultationFee ??
                    doctor.fee ??
                    0,
                ).toLocaleString()}
                )
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function BookingNotFound() {
  return (
    <Card className="mx-auto max-w-lg rounded-2xl border-line bg-card py-0 shadow-sm">
      <CardContent className="p-8 text-center">
        <h1 className="text-xl font-semibold text-ink">
          Specialist not found
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          This doctor profile is not available right now.
        </p>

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
