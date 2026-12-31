
"use client";

import Link from "next/link";
import { Bell, ExternalLink, Menu, RotateCcw } from "lucide-react";

interface PatientHeaderProps {
  title: string;
  patientName: string;
  onMenuClick: () => void;
  onReset: () => void;
}

export function PatientHeader({
  title,
  patientName,
  onMenuClick,
  onReset,
}: PatientHeaderProps) {
  return (
    <header className="sticky top-20.5 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-card/90 px-4 backdrop-blur-xl sm:px-6 xl:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open dashboard menu"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-foreground transition hover:bg-accent-soft lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[11px] font-medium text-muted-foreground sm:block">
            CareSync / Patient Dashboard
          </p>
          <p className="truncate text-sm font-semibold text-foreground sm:mt-0.5">
            {title}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <Link
          href="/dashboard/patient/appointments"
          title="My appointments"
          aria-label="My appointments"
          className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition hover:bg-accent-soft hover:text-brand"
        >
          <Bell className="size-4.5" />
        </Link>

        <button
          type="button"
          onClick={onReset}
          title="Refresh dashboard"
          aria-label="Refresh dashboard"
          className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition hover:bg-accent-soft hover:text-brand"
        >
          <RotateCcw className="size-4.5" />
        </button>

        <Link
          href="/profile"
          className="hidden max-w-40 items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-accent-soft sm:flex"
        >
          <span className="truncate">{patientName}</span>
        </Link>

        <Link
          href="/"
          title="View public website"
          aria-label="View public website"
          className="hidden size-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition hover:bg-accent-soft hover:text-brand xl:flex"
        >
          <ExternalLink className="size-4.5" />
        </Link>
      </div>
    </header>
  );
}
