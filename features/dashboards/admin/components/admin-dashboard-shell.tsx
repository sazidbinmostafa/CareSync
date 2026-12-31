"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Building2,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Stethoscope,
  Users,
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
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/dashboard/admin/departments", label: "Departments", icon: Building2 },
  { href: "/dashboard/admin/appointments", label: "Appointments", icon: CalendarClock },
  { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/admin/analytics", label: "Analytics", icon: BarChart3 },
] as const;

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user as
    | { name?: string | null; email?: string | null; role?: string | null }
    | undefined;
  const userRole = user ? (user.role ?? "patient") : undefined;

  // UX guard only — backend remains the authorization source of truth.
  useEffect(() => {
    if (!isPending && userRole && userRole !== "admin") {
      router.replace(getDashboardHref(userRole));
    }
  }, [isPending, userRole, router]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const activeNav =
    ADMIN_NAV.find((item) => isActive(item.href, "exact" in item ? item.exact : false)) ??
    ADMIN_NAV[0];

  const handleLogout = async () => {
    setMobileOpen(false);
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

  if (!isPending && userRole && userRole !== "admin") {
    return (
      <div className="bg-background px-5 pb-20 pt-28">
        <div className="mx-auto max-w-xl rounded-2xl border border-line-brand bg-brand-soft/50 p-8 text-center">
          <p className="text-base font-semibold text-ink">
            Redirecting to your {userRole} dashboard...
          </p>
        </div>
      </div>
    );
  }

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin dashboard navigation" className="space-y-1.5">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, "exact" in item ? item.exact : false);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-brand-soft text-brand"
                : "text-ink-body hover:bg-accent-soft hover:text-foreground",
            )}
          >
            <Icon className={cn("size-4.5 shrink-0", active ? "text-brand" : "text-muted-foreground")} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="bg-background pt-20.5 text-foreground">
      <div className="flex min-h-[calc(100vh-5.125rem)] w-full items-start">
        <aside className="sticky top-20.5 hidden h-[calc(100vh-5.125rem)] w-68 shrink-0 flex-col border-r border-line bg-card lg:flex">
          <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-white">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">CareSync Admin</p>
              <p className="text-[11px] text-muted-foreground">Platform Control</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {user ? (
              <div className="mb-5 rounded-xl border border-line bg-surface/60 p-3">
                <p className="truncate text-sm font-semibold text-ink">{user.name || "Admin"}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            ) : null}
            {renderLinks()}
          </div>

          <div className="space-y-3 border-t border-line p-4">
            <div className="flex items-center justify-between rounded-xl border border-line bg-surface/50 px-3 py-2">
              <span className="text-xs font-medium text-muted-foreground">Theme</span>
              <ThemeToggle className="size-8 border-line bg-card text-ink hover:bg-accent-soft dark:border-white/15 dark:bg-white/10 dark:text-white" />
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isSigningOut}
              className="flex w-full items-center gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3.5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-300"
            >
              <LogOut className="size-4" />
              {isSigningOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="sticky top-20.5 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-card/90 px-4 backdrop-blur-xl sm:px-6 xl:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin menu"
                className="flex size-10 items-center justify-center rounded-xl border border-line bg-card lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div>
                <p className="hidden text-[11px] font-medium text-muted-foreground sm:block">
                  CareSync / Admin Dashboard
                </p>
                <p className="text-sm font-semibold text-ink">{activeNav.label}</p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-accent-soft hover:text-ink"
            >
              <Activity className="size-3.5 text-brand" />
              Public site
            </Link>
          </div>

          <main className="px-4 py-6 sm:px-6 sm:py-8 xl:px-8">{children}</main>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-72 border-r border-line bg-card p-0">
          <SheetHeader className="border-b border-line p-5 text-left">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-2 text-base font-bold text-ink">
                <ShieldCheck className="size-5 text-brand" />
                CareSync Admin
              </SheetTitle>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close admin menu"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent-soft"
              >
                <X className="size-4" />
              </button>
            </div>
            <SheetDescription className="text-xs text-muted-foreground">
              Platform Administration
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">{renderLinks(() => setMobileOpen(false))}</div>
          <div className="border-t border-line p-4">
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isSigningOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/5 px-4 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-300"
            >
              <LogOut className="size-4" />
              {isSigningOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
