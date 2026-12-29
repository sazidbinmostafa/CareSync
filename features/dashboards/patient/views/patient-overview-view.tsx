
"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Heart,
  MapPin,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePatientDashboard } from "../context/patient-dashboard-context";
import {
  formatPatientCurrency,
  formatPatientDate,
  getAppointmentCounts,
  getTodayKey,
} from "../services/patient-dashboard.service";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const cardAnimation = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

export function PatientOverviewView() {
  const { patient, appointments, payments, savedDoctors } =
    usePatientDashboard();

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  // Read the current date only after hydration.
  const todayKey = isHydrated ? getTodayKey() : "";

  const counts = getAppointmentCounts(appointments, todayKey);

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        (appointment.status === "confirmed" ||
          appointment.status === "pending") &&
        appointment.appointmentDate >= todayKey,
    )
    .sort((a, b) =>
      a.appointmentDate.localeCompare(b.appointmentDate),
    );

  const nextAppointment = upcomingAppointments[0];

  const recentPayments = [...payments]
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate))
    .slice(0, 3);

  const firstName = patient.fullName.trim().split(/\s+/)[0] || "there";

  // Keep the server and initial client render identical.
  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <div className="h-64 animate-pulse rounded-3xl bg-card" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-card"
            />
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          <div className="h-80 animate-pulse rounded-2xl bg-card" />
          <div className="h-80 animate-pulse rounded-2xl bg-card" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <motion.section
        initial="hidden"
        animate="visible"
        variants={cardAnimation}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#09265C] via-[#075DBE] to-[#08AFA9] p-6 text-white shadow-xl shadow-blue-950/10 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-35 border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-24 size-64 rounded-full bg-white/5 blur-2xl" />

        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-medium text-blue-100">
            Your Health. Our Priority.
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100">
            Keep track of your appointments, manage your specialists, and stay
            connected with your healthcare journey.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              className="rounded-xl bg-white px-5 font-semibold text-[#09265C] hover:bg-blue-50"
            >
              Find a Specialist
              <ArrowRight className="ml-1 size-4" />
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/dashboard/patient/appointments" />}
              variant="outline"
              className="rounded-xl border-white/30 bg-white/10 px-5 text-white hover:bg-white/20 hover:text-white"
            >
              My Appointments
            </Button>
          </div>
        </div>
      </motion.section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-foreground">
            Your Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A quick look at your healthcare activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Appointments",
              value: counts.total,
              icon: CalendarDays,
              color: "text-blue-600 bg-blue-500/10",
            },
            {
              label: "Upcoming",
              value: counts.upcoming,
              icon: Clock3,
              color: "text-amber-600 bg-amber-500/10",
            },
            {
              label: "Completed",
              value: counts.completed,
              icon: CheckCircle2,
              color: "text-emerald-600 bg-emerald-500/10",
            },
            {
              label: "Saved Specialists",
              value: savedDoctors.length,
              icon: Heart,
              color: "text-rose-600 bg-rose-500/10",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial="hidden"
                animate="visible"
                variants={cardAnimation}
                transition={{ duration: 0.35, delay: index * 0.07 }}
                className="rounded-2xl border border-line bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </span>
                  <span
                    className={`flex size-10 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon className="size-5" />
                  </span>
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-foreground">
                  {item.value}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <div className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-foreground">
                Next Appointment
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your next scheduled consultation.
              </p>
            </div>
            <Link
              href="/dashboard/patient/appointments"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all
            </Link>
          </div>

          {nextAppointment ? (
            <div className="mt-5 rounded-2xl border border-line bg-surface/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
                  <Image
                    src={nextAppointment.doctorImage}
                    alt={nextAppointment.doctorName}
                    fill
                    sizes="64px"
                    className="object-cover object-top"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-bold text-foreground">
                    {nextAppointment.doctorName}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {nextAppointment.specialty}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      nextAppointment.status === "confirmed"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-300"
                    }`}
                  >
                    {nextAppointment.status === "confirmed"
                      ? "Confirmed"
                      : "Pending"}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-sm text-ink-body">
                  <CalendarDays className="size-4 text-brand" />
                  {formatPatientDate(nextAppointment.appointmentDate)}
                </div>
                <div className="flex items-center gap-2.5 text-sm text-ink-body">
                  <Clock3 className="size-4 text-brand" />
                  {nextAppointment.appointmentTime}
                </div>
                <div className="flex items-center gap-2.5 text-sm text-ink-body">
                  {nextAppointment.consultationType === "online" ? (
                    <Video className="size-4 text-brand" />
                  ) : (
                    <MapPin className="size-4 text-brand" />
                  )}
                  {nextAppointment.consultationType === "online"
                    ? "Online consultation"
                    : "In-person visit"}
                </div>
                <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                  <CreditCard className="size-4 text-brand" />
                  {formatPatientCurrency(nextAppointment.consultationFee)}
                </div>
              </div>

              <Link
                href="/dashboard/patient/appointments"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
              >
                View appointment details
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-line p-8 text-center">
              <CalendarDays className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-semibold text-foreground">
                No upcoming appointments
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Find a specialist and schedule your next consultation.
              </p>
              <Link
                href="/doctors"
                className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline"
              >
                Browse specialists
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-foreground">
                Recent Payments
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your latest transactions.
              </p>
            </div>
            <Link
              href="/dashboard/patient/payments"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {recentPayments.map((payment) => (
              <div key={payment.id} className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <CreditCard className="size-4.5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {payment.doctorName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatPatientDate(payment.paymentDate)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">
                    {formatPatientCurrency(payment.amount)}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] font-semibold ${
                      payment.status === "paid"
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-amber-600 dark:text-amber-300"
                    }`}
                  >
                    {payment.status.charAt(0).toUpperCase() +
                      payment.status.slice(1)}
                  </p>
                </div>
              </div>
            ))}

            {recentPayments.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No payment records yet.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-foreground">
              Your Saved Specialists
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Specialists {"you've"} bookmarked.
            </p>
          </div>
          <Link
            href="/dashboard/patient/saved-doctors"
            className="text-xs font-semibold text-brand hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {savedDoctors.slice(0, 2).map((doctor) => (
            <div
              key={doctor.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface/50 p-3"
            >
              <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                  src={doctor.image}
                  alt={doctor.name}
                  fill
                  sizes="48px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {doctor.name}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {doctor.specialty}
                </p>
              </div>
              <Heart className="size-4 shrink-0 fill-rose-500 text-rose-500" />
            </div>
          ))}

          {savedDoctors.length === 0 && (
            <p className="text-sm text-muted-foreground">
              You {"haven't"} saved any specialists yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
