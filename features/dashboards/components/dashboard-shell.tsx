
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Activity,
  BadgeCheck,
  Bell,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  ExternalLink,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardHref } from "@/lib/care-data";
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    title: "Overview",
    href: "/dashboard/operator",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Appointments",
    href: "/dashboard/operator/appointments",
    icon: CalendarDays,
  },
  {
    title: "Schedule",
    href: "/dashboard/operator/schedule",
    icon: CalendarClock,
  },
  {
    title: "Analytics",
    href: "/dashboard/operator/analytics",
    icon: ChartColumn,
  },
  {
    title: "Doctor Profile",
    href: "/dashboard/operator/profile",
    icon: UserRound,
  },
] as const;

function getInitials(name?: string | null): string {
  if (!name?.trim()) {
    return "DR";
  }

  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DR"
  );
}

const surfaceThemeToggleClass =
  "border-line bg-card text-ink hover:bg-accent-soft dark:border-white/15 dark:bg-white/10 dark:text-white";

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();

  const { profile, appointments, refreshDashboard } = useDoctorDashboard();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string | null;
      }
    | undefined;

  const userRole = user ? (user.role ?? "patient") : undefined;

  // UX role guard only — backend remains the authorization source of truth.
  useEffect(() => {
    if (!isPending && userRole && userRole !== "operator") {
      router.replace(getDashboardHref(userRole));
    }
  }, [isPending, userRole, router]);

  const pendingCount = appointments.filter(
    (appointment) => appointment.status === "pending",
  ).length;

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const activeItem =
    NAV_ITEMS.find((item) =>
      isActive(item.href, "exact" in item ? item.exact : false),
    ) ?? NAV_ITEMS[0];

  const handleLogout = async () => {
    setMobileOpen(false);

    if (!user) {
      toast.info("You are not signed in to an operator account.");
      router.push("/");
      return;
    }

    setIsSigningOut(true);

    try {
      await signOut();
      toast.success("You have been signed out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isPending && userRole && userRole !== "operator") {
    return (
      <div className="bg-background px-5 pt-28 pb-20">
        <div className="mx-auto max-w-xl rounded-2xl border border-line-brand bg-brand-soft/50 p-8 text-center">
          <p className="text-base font-semibold text-ink">
            Redirecting to your {userRole} dashboard...
          </p>
        </div>
      </div>
    );
  }

  const renderNavLinks = (
    idPrefix: string,
    onNavigate?: () => void,
    isCollapsed = false,
  ) => (
    <nav aria-label="Doctor dashboard navigation" className="space-y-1.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;

        const active = isActive(
          item.href,
          "exact" in item ? item.exact : false,
        );

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={isCollapsed ? item.title : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors",
              isCollapsed && "justify-center px-0",
              active
                ? "bg-brand-soft text-brand"
                : "text-ink-body hover:bg-accent-soft hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`${idPrefix}-active-nav`}
                className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#0875F9]"
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 30,
                }}
              />
            ) : null}

            <Icon
              className={cn(
                "size-5 shrink-0",
                active ? "text-brand" : "text-muted-foreground",
              )}
            />

            {!isCollapsed ? (
              <span className="flex-1">{item.title}</span>
            ) : null}

            {!isCollapsed &&
            item.title === "Appointments" &&
            pendingCount > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                {pendingCount}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  const renderDoctorCard = (isCollapsed = false) => {
    const doctorName = profile?.name?.trim() || user?.name?.trim() || "Doctor";

    const doctorImage = profile?.image || user?.image || null;

    const specialization =
      profile?.specialization?.trim() || "Medical Professional";

    return (
      <Link
        href="/dashboard/operator/profile"
        onClick={() => setMobileOpen(false)}
        title={isCollapsed ? doctorName : undefined}
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-line bg-surface/70 p-3 transition hover:border-line-brand hover:bg-brand-soft/40",
          isCollapsed && "justify-center p-2",
        )}
      >
        <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-xs font-bold text-white">
          {doctorImage ? (
            <Image
              src={doctorImage}
              alt={doctorName}
              fill
              sizes="44px"
              className="object-cover object-top"
            />
          ) : (
            getInitials(doctorName)
          )}
        </span>

        {!isCollapsed ? (
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
              <span className="truncate">{doctorName}</span>

              {profile?.verified ? (
                <BadgeCheck className="size-3.5 shrink-0 text-[#0875F9]" />
              ) : null}
            </span>

            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {specialization}
            </span>
          </span>
        ) : null}
      </Link>
    );
  };

  return (
    <div className="bg-background pt-20.5 text-foreground">
      <div className="flex min-h-[calc(100vh-5.125rem)] w-full items-start">
        {/* Desktop collapsible sidebar */}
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
              <Link
                href="/"
                className="flex items-center gap-2.5"
                aria-label="CareSync home"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-white shadow-md shadow-blue-500/20">
                  <Activity className="size-5" />
                </span>

                <span>
                  <span className="block text-lg font-bold leading-5 tracking-tight text-[#09265C] dark:text-foreground">
                    Care<span className="text-[#08BFAF]">Sync</span>
                  </span>

                  <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Doctor Portal
                  </span>
                </span>
              </Link>
            ) : (
              <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-white shadow-md shadow-blue-500/20">
                <Activity className="size-5" />
              </span>
            )}

            {!collapsed ? (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-soft hover:text-foreground"
              >
                <PanelLeftClose className="size-4.5" />
              </button>
            ) : null}
          </div>

          <div className="space-y-5 overflow-y-auto px-4 py-5">
            {renderDoctorCard(collapsed)}
            {renderNavLinks("desktop", undefined, collapsed)}
          </div>

          <div className="mt-auto space-y-3 border-t border-line p-4">
            {collapsed ? (
              <>
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setCollapsed(false)}
                    aria-label="Expand sidebar"
                    className="flex size-10 items-center justify-center rounded-xl border border-line text-muted-foreground transition hover:bg-accent-soft hover:text-foreground"
                  >
                    <PanelLeftOpen className="size-4.5" />
                  </button>
                </div>

                <div className="flex justify-center">
                  <ThemeToggle className={surfaceThemeToggleClass} />
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-line bg-surface/50 px-3.5 py-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Appearance
                </span>

                <ThemeToggle
                  className={cn("size-9", surfaceThemeToggleClass)}
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={isSigningOut}
              title="Logout"
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/12 disabled:opacity-50 dark:text-rose-300",
                collapsed && "justify-center px-0",
              )}
            >
              <LogOut className="size-4.5 shrink-0" />

              {!collapsed ? (
                <span>{isSigningOut ? "Signing out..." : "Logout"}</span>
              ) : null}
            </button>
          </div>
        </aside>

        {/* Main content column */}
        <div className="min-w-0 flex-1">
          <div className="sticky top-20.5 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-card/90 px-4 backdrop-blur-xl sm:px-6 xl:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open dashboard menu"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-foreground transition hover:bg-accent-soft lg:hidden"
              >
                <Menu className="size-5" />
              </button>

              <div className="min-w-0">
                <p className="hidden text-[11px] font-medium text-muted-foreground sm:block">
                  CareSync / Doctor Dashboard
                </p>

                <p className="truncate text-sm font-semibold text-foreground sm:mt-0.5">
                  {activeItem.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <Link
                href="/dashboard/operator/appointments?status=pending"
                className="relative inline-flex size-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition hover:bg-accent-soft hover:text-brand"
                aria-label={`Review ${pendingCount} pending requests`}
                title="Pending appointment requests"
              >
                <Bell className="size-4.5" />

                {pendingCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex size-4.5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                    {pendingCount}
                  </span>
                ) : null}
              </Link>

              <button
                type="button"
                onClick={refreshDashboard}
                title="Refresh dashboard"
                aria-label="Refresh dashboard"
                className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition hover:bg-accent-soft hover:text-brand"
              >
                <RotateCcw className="size-4.5" />
              </button>

              {isPending ? (
                <div
                  className="h-10 w-24 animate-pulse rounded-xl bg-muted"
                  aria-hidden="true"
                />
              ) : user ? (
                <Link
                  href="/dashboard/operator/profile"
                  className="hidden items-center gap-2 rounded-xl border border-line bg-card py-1.5 pl-1.5 pr-3 transition hover:bg-accent-soft sm:flex"
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {getInitials(user.name)}
                  </span>

                  <span className="max-w-28 truncate text-xs font-semibold text-foreground">
                    {user.name ?? "Operator"}
                  </span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="hidden h-10 items-center rounded-xl border border-line-brand bg-card px-4 text-xs font-semibold text-brand transition hover:bg-brand-soft sm:inline-flex"
                >
                  Sign In
                </Link>
              )}

              <Link
                href="/"
                title="View public website"
                aria-label="View public website"
                className="hidden size-10 items-center justify-center rounded-xl border border-line bg-card text-muted-foreground transition hover:bg-accent-soft hover:text-brand xl:flex"
              >
                <ExternalLink className="size-4.5" />
              </Link>
            </div>
          </div>

          <main className="px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
            {noticeVisible ? (
              <div className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-line-brand bg-brand-soft/50 px-4 py-3 text-xs leading-6 text-ink-body">
                <p className="flex items-start gap-2.5">
                  <Info className="mt-1 size-4 shrink-0 text-brand" />

                  <span>
                    <span className="font-semibold text-foreground">
                      Frontend demo mode.
                    </span>{" "}
                    {user
                      ? `Signed in as ${user.name ?? user.email}.`
                      : "You are viewing a demo session."}{" "}
                    All dashboard actions update local mock data only and are
                    not saved to a server.{" "}
                    {!user ? (
                      <Link
                        href="/login"
                        className="font-semibold text-brand hover:underline"
                      >
                        Sign in
                      </Link>
                    ) : null}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => setNoticeVisible(false)}
                  aria-label="Dismiss demo notice"
                  className="rounded-md p-0.5 text-muted-foreground transition hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : null}

            {children}
          </main>
        </div>
      </div>

      {/* Mobile navigation Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-80 border-r border-line bg-card p-0"
        >
          <SheetHeader className="border-b border-line p-5 text-left">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-2.5 text-lg font-bold text-[#09265C] dark:text-foreground">
                <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-white">
                  <Activity className="size-5" />
                </span>

                <span>
                  Care<span className="text-[#08BFAF]">Sync</span>
                </span>
              </SheetTitle>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close dashboard menu"
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-soft hover:text-foreground"
              >
                <X className="size-4.5" />
              </button>
            </div>

            <SheetDescription className="text-xs text-muted-foreground">
              Doctor &amp; Operator Workspace
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            {renderDoctorCard(false)}
            {renderNavLinks("mobile", () => setMobileOpen(false), false)}
          </div>

          <div className="space-y-3 border-t border-line p-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-accent-soft hover:text-foreground"
            >
              <ExternalLink className="size-4.5" />
              Back to public website
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isSigningOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/5 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/12 disabled:opacity-50 dark:text-rose-300"
            >
              <LogOut className="size-4.5" />
              {isSigningOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
