
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  CalendarDays,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";
import { getPatientInitials } from "../services/patient-dashboard.service";
import type { PatientInfo } from "../types/patient-dashboard.types";

const NAV_ITEMS = [
  { title: "Overview", href: "/dashboard/patient", icon: LayoutDashboard, exact: true },
  { title: "My Appointments", href: "/dashboard/patient/appointments", icon: CalendarDays },
  { title: "Payment History", href: "/dashboard/patient/payments", icon: CreditCard },
  { title: "Saved Specialists", href: "/dashboard/patient/saved-doctors", icon: Heart },
] as const;

interface PatientSidebarProps {
  pathname: string;
  patient: PatientInfo;
  collapsed: boolean;
  onCollapse: () => void;
  onExpand: () => void;
  onLogout: () => void;
  isSigningOut: boolean;
}

export function PatientSidebar({
  pathname,
  patient,
  collapsed,
  onCollapse,
  onExpand,
  onLogout,
  isSigningOut,
}: PatientSidebarProps) {
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside
      className={cn(
        "sticky top-20.5 hidden h-[calc(100vh-5.125rem)] shrink-0 flex-col border-r border-line bg-card transition-all duration-300 lg:flex",
        collapsed ? "w-22" : "w-72",
      )}
    >
      <div
        className={cn(
          "flex h-18 items-center border-b border-line px-4",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        {!collapsed ? (
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-white">
              <Activity className="size-5" />
            </span>
            <span>
              <span className="block text-lg font-bold leading-5 text-[#09265C] dark:text-foreground">
                Care<span className="text-[#08BFAF]">Sync</span>
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Patient Portal
              </span>
            </span>
          </Link>
        ) : (
          <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-white">
            <Activity className="size-5" />
          </span>
        )}

        {!collapsed && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse sidebar"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-soft hover:text-foreground"
          >
            <PanelLeftClose className="size-4.5" />
          </button>
        )}
      </div>

      <div className="space-y-5 overflow-y-auto px-4 py-5">
        <Link
          href="/profile"
          title={collapsed ? patient.fullName : undefined}
          className={cn(
            "flex items-center gap-3 rounded-2xl border border-line bg-surface/70 p-3 transition hover:border-line-brand hover:bg-brand-soft/40",
            collapsed && "justify-center p-2",
          )}
        >
          <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-xs font-bold text-white">
            {patient.image ? (
              <Image
                src={patient.image}
                alt={patient.fullName}
                fill
                sizes="44px"
                className="object-cover"
              />
            ) : (
              getPatientInitials(patient.fullName)
            )}
          </span>

          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">
                {patient.fullName}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                Patient Account
              </span>
            </span>
          )}
        </Link>

        <nav aria-label="Patient dashboard navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, "exact" in item ? item.exact : false);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.title : undefined}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-brand-soft text-brand"
                    : "text-ink-body hover:bg-accent-soft hover:text-foreground",
                )}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-[#0875F9]" />
                )}
                <Icon className={cn("size-5 shrink-0", active ? "text-brand" : "text-muted-foreground")} />
                {!collapsed && <span>{item.title}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto space-y-3 border-t border-line p-4">
        {collapsed ? (
          <>
            <button
              type="button"
              onClick={onExpand}
              aria-label="Expand sidebar"
              className="flex size-10 w-full items-center justify-center rounded-xl border border-line text-muted-foreground transition hover:bg-accent-soft"
            >
              <PanelLeftOpen className="size-4.5" />
            </button>
            <div className="flex justify-center">
              <ThemeToggle />
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-line bg-surface/50 px-3.5 py-2">
            <span className="text-xs font-medium text-muted-foreground">Appearance</span>
            <ThemeToggle className="size-9" />
          </div>
        )}

        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-accent-soft hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
          title={collapsed ? "My Profile" : undefined}
        >
          <UserRound className="size-4.5 shrink-0" />
          {!collapsed && "My Profile"}
        </Link>

        <button
          type="button"
          onClick={onLogout}
          disabled={isSigningOut}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-300",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="size-4.5 shrink-0" />
          {!collapsed && (isSigningOut ? "Signing out..." : "Logout")}
        </button>
      </div>
    </aside>
  );
}
