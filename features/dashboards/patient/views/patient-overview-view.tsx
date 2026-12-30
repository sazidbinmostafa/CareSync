
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Heart,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type {
  PatientAppointment,
  PatientPayment,
  SavedDoctor,
} from "../types/patient-dashboard.types";

import { usePatientDashboard } from "../context/patient-dashboard-context";

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

function formatDate(value: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getStatusClass(status: string) {
  switch (status) {
    case "confirmed":
    case "completed":
    case "paid":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

    case "pending":
      return "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400";

    case "cancelled":
    case "failed":
      return "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";

    case "refunded":
      return "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400";

    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getAppointmentDate(value: string): Date | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function LoadingOverview() {
  return (
    <div className="space-y-7">
      <div className="h-52 animate-pulse rounded-3xl bg-muted" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-80 animate-pulse rounded-2xl bg-muted xl:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  href,
  action,
}: {
  icon: typeof CalendarDays;
  title: string;
  description: string;
  href: string;
  action: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        <Icon className="size-6" />
      </div>

      <h3 className="font-semibold">{title}</h3>

      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {description}
      </p>

      <Link
        href={href}
        className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {action}
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

export function PatientOverviewView() {
  const {
    patient,
    appointments,
    payments,
    savedDoctors,
    loading,
    error,
    refreshDashboard,
  } = usePatientDashboard();

  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Date());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const dashboard = useMemo(() => {
    if (!today) {
      return {
        upcomingAppointments: [] as PatientAppointment[],
        nextAppointment: null as PatientAppointment | null,
        recentAppointments: [] as PatientAppointment[],
        recentPayments: [] as PatientPayment[],
        completedCount: 0,
      };
    }

    const startOfToday = new Date(today);
    startOfToday.setHours(0, 0, 0, 0);

    const upcomingAppointments = appointments
      .filter((appointment: PatientAppointment) => {
        const date = getAppointmentDate(appointment.appointmentDate);

        return (
          date !== null &&
          date >= startOfToday &&
          (appointment.status === "confirmed" ||
            appointment.status === "pending")
        );
      })
      .sort(
        (a: PatientAppointment, b: PatientAppointment) =>
          (getAppointmentDate(a.appointmentDate)?.getTime() ?? 0) -
          (getAppointmentDate(b.appointmentDate)?.getTime() ?? 0),
      );

    const recentAppointments = [...appointments]
      .sort(
        (a: PatientAppointment, b: PatientAppointment) =>
          (getAppointmentDate(b.appointmentDate)?.getTime() ?? 0) -
          (getAppointmentDate(a.appointmentDate)?.getTime() ?? 0),
      )
      .slice(0, 4);

    const recentPayments = [...payments]
      .sort(
        (a: PatientPayment, b: PatientPayment) =>
          new Date(b.paymentDate).getTime() -
          new Date(a.paymentDate).getTime(),
      )
      .slice(0, 3);

    return {
      upcomingAppointments,
      nextAppointment: upcomingAppointments[0] ?? null,
      recentAppointments,
      recentPayments,
      completedCount: appointments.filter(
        (item: PatientAppointment) => item.status === "completed",
      ).length,
    };
  }, [appointments, payments, today]);

  if (loading || !today) {
    return <LoadingOverview />;
  }

  const stats = [
    {
      title: "Total Appointments",
      value: appointments.length,
      description: "All your appointments",
      icon: CalendarDays,
      iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Upcoming",
      value: dashboard.upcomingAppointments.length,
      description: "Scheduled consultations",
      icon: Clock3,
      iconClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
    },
    {
      title: "Completed",
      value: dashboard.completedCount,
      description: "Completed consultations",
      icon: CheckCircle2,
      iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Saved Specialists",
      value: savedDoctors.length,
      description: "Your favorite doctors",
      icon: Heart,
      iconClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="visible"
      className="space-y-7"
    >
      {/* Welcome hero */}
      <motion.section
        variants={fadeUp}
        className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#09265C] via-[#075DBE] to-[#08AFA9] px-6 py-8 text-white shadow-lg sm:px-9 sm:py-10"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-12 size-52 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute bottom-0 right-16 opacity-10">
          <Stethoscope className="size-52" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <Badge className="mb-5 border border-white/20 bg-white/10 text-white hover:bg-white/10">
            <Activity className="mr-1.5 size-3.5" />
            Your healthcare dashboard
          </Badge>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Welcome back, {patient.fullName || "there"}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-blue-50/90 sm:text-base">
            Take control of your healthcare journey. Manage your
            appointments, discover specialists, and keep track of
            your consultations in one place.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-[#075DBE] transition-colors hover:bg-blue-50"
            >
              <Plus className="mr-2 size-4" />
              Book an Appointment
            </Link>

            <Link
              href="/dashboard/patient/appointments"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-4 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              My Appointments
              <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* API error */}
      {error && (
        <motion.div
          variants={fadeUp}
          className="flex flex-col gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <Activity className="mt-0.5 size-5 shrink-0 text-amber-600" />

            <div>
              <p className="text-sm font-semibold">
                Some dashboard information is unavailable.
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {error}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refreshDashboard()}
            className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            Try again
          </button>
        </motion.div>
      )}

      {/* Statistics */}
      <motion.section variants={fadeUp}>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              Your Overview
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              A quick look at your healthcare activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshDashboard()}
            className="inline-flex h-9 items-center justify-center rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Activity className="mr-2 size-4" />
            Refresh
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Card
              key={stat.title}
              className="rounded-2xl border border-line bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex size-11 items-center justify-center rounded-xl ${stat.iconClass}`}
                >
                  <stat.icon className="size-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.section>

      {/* Appointments and next appointment */}
      <div className="grid gap-6 xl:grid-cols-3">
        <motion.section variants={fadeUp} className="xl:col-span-2">
          <Card className="h-full rounded-2xl border border-line bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base font-bold">
                  My Appointments
                </CardTitle>

                <p className="mt-1 text-sm text-muted-foreground">
                  Keep track of your consultations.
                </p>
              </div>

              <Link
                href="/dashboard/patient/appointments"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                View all
                <ArrowRight className="size-4" />
              </Link>
            </CardHeader>

            <CardContent>
              {dashboard.recentAppointments.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No appointments yet"
                  description="Find a specialist and book your first consultation."
                  href="/doctors"
                  action="Find Specialists"
                />
              ) : (
                <div className="divide-y divide-border">
                  {dashboard.recentAppointments.map(
                    (appointment: PatientAppointment) => (
                      <div
                        key={appointment.id}
                        className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-sm font-bold text-brand">
                            {getInitials(
                              appointment.doctorName || "Doctor",
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {appointment.doctorName || "Specialist"}
                            </p>

                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {appointment.specialty || "General consultation"}
                            </p>

                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <CalendarDays className="size-3.5" />
                                {formatDate(appointment.appointmentDate)}
                              </span>

                              <span>•</span>

                              <span>{appointment.appointmentTime}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <Badge
                            variant="outline"
                            className={`capitalize ${getStatusClass(appointment.status)}`}
                          >
                            {appointment.status}
                          </Badge>

                          <span className="text-sm font-semibold tabular-nums">
                            {formatCurrency(appointment.consultationFee)}
                          </span>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.section>

        <motion.section variants={fadeUp}>
          <Card className="h-full overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">
                  Next Appointment
                </CardTitle>

                <div className="flex size-9 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                  <Clock3 className="size-5" />
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Your upcoming consultation.
              </p>
            </CardHeader>

            <CardContent>
              {dashboard.nextAppointment ? (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-gradient-to-br from-[#09265C] to-[#087C9C] p-5 text-white">
                    <p className="text-xs font-medium text-blue-100">
                      {formatDate(
                        dashboard.nextAppointment.appointmentDate,
                      )}
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {dashboard.nextAppointment.appointmentTime}
                    </p>

                    <div className="mt-4 border-t border-white/15 pt-4">
                      <p className="text-sm font-semibold">
                        {dashboard.nextAppointment.doctorName}
                      </p>

                      <p className="mt-1 text-xs text-blue-100">
                        {dashboard.nextAppointment.specialty}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Consultation
                      </span>

                      <span className="font-medium capitalize">
                        {dashboard.nextAppointment.consultationType}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Consultation fee
                      </span>

                      <span className="font-semibold">
                        {formatCurrency(
                          dashboard.nextAppointment.consultationFee,
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Status
                      </span>

                      <Badge
                        variant="outline"
                        className={`capitalize ${getStatusClass(dashboard.nextAppointment.status)}`}
                      >
                        {dashboard.nextAppointment.status}
                      </Badge>
                    </div>
                  </div>

                  <Link
                    href="/dashboard/patient/appointments"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    Appointment details
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              ) : (
                <EmptyState
                  icon={CalendarDays}
                  title="Nothing scheduled"
                  description="Your next appointment will appear here after booking."
                  href="/doctors"
                  action="Book Appointment"
                />
              )}
            </CardContent>
          </Card>
        </motion.section>
      </div>

      {/* Payments and saved specialists */}
      <div className="grid gap-6 xl:grid-cols-2">
        <motion.section variants={fadeUp}>
          <Card className="h-full rounded-2xl border border-line bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base font-bold">
                  Recent Payments
                </CardTitle>

                <p className="mt-1 text-sm text-muted-foreground">
                  Your recent transaction history.
                </p>
              </div>

              <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Wallet className="size-5" />
              </div>
            </CardHeader>

            <CardContent>
              {dashboard.recentPayments.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No payment records"
                  description="Your payment history and invoices will appear here."
                  href="/dashboard/patient/payments"
                  action="View Payments"
                />
              ) : (
                <div className="divide-y divide-border">
                  {dashboard.recentPayments.map(
                    (payment: PatientPayment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-brand">
                            <FileText className="size-5" />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {payment.doctorName}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatDate(payment.paymentDate)}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                              {payment.paymentMethod}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <span className="text-sm font-bold tabular-nums">
                            {formatCurrency(payment.amount)}
                          </span>

                          <Badge
                            variant="outline"
                            className={`capitalize ${getStatusClass(payment.status)}`}
                          >
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}

              {dashboard.recentPayments.length > 0 && (
                <Link
                  href="/dashboard/patient/payments"
                  className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  View payment history
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </CardContent>
          </Card>
        </motion.section>

        <motion.section variants={fadeUp}>
          <Card className="h-full rounded-2xl border border-line bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base font-bold">
                  Saved Specialists
                </CardTitle>

                <p className="mt-1 text-sm text-muted-foreground">
                  Doctors you have bookmarked.
                </p>
              </div>

              <div className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Heart className="size-5" />
              </div>
            </CardHeader>

            <CardContent>
              {savedDoctors.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="No saved specialists"
                  description="Save doctors to find them easily the next time you visit."
                  href="/doctors"
                  action="Explore Doctors"
                />
              ) : (
                <div className="space-y-3">
                  {savedDoctors.slice(0, 3).map(
                    (doctor: SavedDoctor) => (
                      <div
                        key={doctor.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-surface"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-bold text-brand">
                            {getInitials(doctor.name || "Doctor")}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {doctor.name}
                            </p>

                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {doctor.specialty}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="size-3" />
                              {doctor.location || "Location unavailable"}
                            </p>
                          </div>
                        </div>

                        <Link
                          href={`/doctors/${doctor.id}`}
                          aria-label={`View ${doctor.name}`}
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <ArrowUpRight className="size-4" />
                        </Link>
                      </div>
                    ),
                  )}

                  <Link
                    href="/dashboard/patient/saved-doctors"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    View all saved specialists
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.section>
      </div>

      {/* Quick actions */}
      <motion.section variants={fadeUp}>
        <div className="mb-4">
          <h2 className="text-lg font-bold tracking-tight">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Everything you need, just one click away.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/doctors"
            className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Search className="size-6" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold">Find Specialists</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Discover the right doctor for you.
              </p>
            </div>

            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/dashboard/patient/appointments"
            className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <CalendarDays className="size-6" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold">Manage Appointments</p>

              <p className="mt-1 text-xs text-muted-foreground">
                View and manage your bookings.
              </p>
            </div>

            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/dashboard/patient/payments"
            className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <FileText className="size-6" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold">Payments & Invoices</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Access your payment records and invoices.
              </p>
            </div>

            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </motion.section>

      {/* Account security */}
      <motion.section variants={fadeUp}>
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <ShieldCheck className="size-6" />
            </div>

            <div>
              <h3 className="font-semibold">
                Your health information matters
              </h3>

              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                Keep your contact information up to date so your
                healthcare providers can reach you when needed.
              </p>
            </div>
          </div>

          <Link
            href="/profile"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            Manage Profile
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </motion.section>
    </motion.div>
  );
}
