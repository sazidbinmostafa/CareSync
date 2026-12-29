
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Info, LogOut, X } from "lucide-react";
import { toast } from "sonner";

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

import { usePatientDashboard } from "../context/patient-dashboard-context";
import { PatientSidebar } from "./patient-sidebar";
import { PatientHeader } from "./patient-header";

const NAV_TITLES = [
  { href: "/dashboard/patient", title: "Overview", exact: true },
  { href: "/dashboard/patient/appointments", title: "My Appointments" },
  { href: "/dashboard/patient/payments", title: "Payment History" },
  { href: "/dashboard/patient/saved-doctors", title: "Saved Specialists" },
] as const;

export function PatientDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { patient, resetDemoData } = usePatientDashboard();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user as
    | { name?: string | null; email?: string | null; role?: string | null }
    | undefined;

  const userRole = user ? user.role ?? "patient" : undefined;

  useEffect(() => {
    if (!isPending && userRole && userRole !== "patient") {
      router.replace(getDashboardHref(userRole));
    }
  }, [isPending, userRole, router]);

  const activeItem =
    NAV_TITLES.find((item) =>
      "exact" in item && item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? NAV_TITLES[0];

  const handleLogout = async () => {
    setMobileOpen(false);

    if (!user) {
      toast.info("You are viewing the patient demo.");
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

  if (!isPending && userRole && userRole !== "patient") {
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

  return (
    <div className="bg-background pt-20.5 text-foreground">
      <div className="flex min-h-[calc(100vh-5.125rem)] w-full items-start">
        <PatientSidebar
          pathname={pathname}
          patient={patient}
          collapsed={collapsed}
          onCollapse={() => setCollapsed(true)}
          onExpand={() => setCollapsed(false)}
          onLogout={handleLogout}
          isSigningOut={isSigningOut}
        />

        <div className="min-w-0 flex-1">
          <PatientHeader
            title={activeItem.title}
            patientName={patient.fullName}
            onMenuClick={() => setMobileOpen(true)}
            onReset={resetDemoData}
          />

          <main className="px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
            {noticeVisible && (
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
                    Dashboard changes update local mock data only.
                    {!user && (
                      <>
                        {" "}
                        <Link href="/login" className="font-semibold text-brand hover:underline">
                          Sign in
                        </Link>
                      </>
                    )}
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
            )}

            {children}
          </main>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-80 border-r border-line bg-card p-0"
        >
          <SheetHeader className="border-b border-line p-5 text-left">
            <SheetTitle className="text-lg font-bold text-[#09265C] dark:text-foreground">
              Care<span className="text-[#08BFAF]">Sync</span>
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Patient Portal
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-5 p-4">
            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl border border-line bg-surface/70 p-3"
            >
              <p className="text-sm font-semibold">{patient.fullName}</p>
              <p className="mt-1 text-xs text-muted-foreground">Patient Account</p>
            </Link>

            <nav aria-label="Mobile patient navigation" className="space-y-1.5">
              {NAV_TITLES.map((item) => {
                const active = "exact" in item && item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block rounded-xl px-3.5 py-3 text-sm font-semibold transition",
                      active
                        ? "bg-brand-soft text-brand"
                        : "text-ink-body hover:bg-accent-soft",
                    )}
                  >
                    {item.title}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-line p-4">
            <button
              type="button"
              onClick={handleLogout}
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
