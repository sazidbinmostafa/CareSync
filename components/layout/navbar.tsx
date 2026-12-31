"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Baby,
  Bone,
  Brain,
  BrainCircuit,
  CalendarDays,
  ChevronDown,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardHref, getRoleLabel } from "@/lib/care-data";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const departmentLinks = [
  { title: "Cardiology", href: "/doctors?department=Cardiology", icon: HeartPulse },
  { title: "Neurology", href: "/doctors?department=Neurology", icon: BrainCircuit },
  { title: "Pediatrics", href: "/doctors?department=Pediatrics", icon: Baby },
  { title: "Dermatology", href: "/doctors?department=Dermatology", icon: Activity },
  { title: "Orthopedics", href: "/doctors?department=Orthopedics", icon: Bone },
  { title: "Psychiatry", href: "/doctors?department=Psychiatry", icon: Brain },
  { title: "General Medicine", href: "/doctors?department=General%20Medicine", icon: Stethoscope },
] as const;

const mainLinks = [
  { title: "Home", href: "/" },
  { title: "Find Specialists", href: "/doctors" },
  { title: "AI Health Assistant", href: "/assistant" },
] as const;

function getInitials(name?: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "U";
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; role?: string | null }
    | undefined;
  const role = user?.role ?? "patient";
  const dashboardHref = getDashboardHref(role);
  const appointmentsHref =
    role === "operator"
      ? "/dashboard/operator/appointments"
      : role === "admin"
        ? "/dashboard/admin/appointments"
        : "/dashboard/patient/appointments";
  const isAuthenticated = !!user;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return pathname === "/";
    return pathname.startsWith(href);
  };

  const linkClass = (href: string) =>
    cn(
      "relative flex items-center gap-1 py-2 text-sm font-medium transition-colors duration-200",
      isActive(href) ? "text-white" : "text-blue-100/80 hover:text-white",
    );

  const handleLogout = async () => {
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

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className={cn(
        "sticky top-0 z-50 -mb-20.5 w-full transition-all duration-300 bg-[#071D43] dark:bg-[#040d1f]",
        scrolled
          ? "border-b border-white/10 shadow-lg shadow-black/10 backdrop-blur-xl"
          : "border-b border-white/5 backdrop-blur-md",
      )}
    >
      <nav
        aria-label="Main navigation"
        className="container mx-auto flex h-20.5 items-center justify-between px-5 sm:px-8"
      >
        <Link
          href="/"
          aria-label="CareSync homepage"
          className="relative z-10 flex shrink-0 items-center gap-2"
        >
          <Image
            src="/logo/CareSync.png"
            alt="CareSync"
            width={176}
            height={48}
            priority
            className="h-auto max-h-11 w-auto object-contain"
          />
          <span className="text-2xl font-bold text-white">
            Care<span className="text-[#08BFAF]">Sync</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 xl:flex">
          {mainLinks.slice(0, 2).map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.title}
              {isActive(link.href) && (
                <motion.span
                  layoutId="navbar-active"
                  className="absolute -bottom-0.75 left-0 h-0.5 w-full rounded-full bg-linear-to-r from-[#0875F9] to-[#08BFAF]"
                />
              )}
            </Link>
          ))}

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              openOnHover
              delay={120}
              closeDelay={120}
              className="group inline-flex items-center gap-1 py-2 text-sm font-medium text-blue-100/80 transition hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-4 focus-visible:ring-offset-[#09265C] data-popup-open:text-white cursor-pointer"
            >
              <Link href="/departments" className={linkClass("/departments")}>
                Clinics & Departments
                {isActive("/departments") && (
                  <motion.span
                    layoutId="navbar-active"
                    className="absolute -bottom-0.75 left-0 h-0.5 w-full rounded-full bg-linear-to-r from-[#0875F9] to-[#08BFAF]"
                  />
                )}
              </Link>
              <ChevronDown size={15} className="transition-transform duration-200 group-data-popup-open:rotate-180" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="start"
              sideOffset={14}
              className="w-64 rounded-2xl border border-line-brand/80 bg-card p-2 shadow-2xl ring-0"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">
                  Medical Departments
                </DropdownMenuLabel>

                {departmentLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem
                      key={item.title}
                      className="cursor-pointer rounded-xl p-3 focus:bg-brand-soft"
                      render={(props) => <Link {...props} href={item.href} />}
                    >
                      <Icon className="mr-3 text-brand" size={19} />
                      <span className="font-medium text-ink">{item.title}</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="cursor-pointer rounded-xl justify-between font-semibold text-brand focus:bg-brand-soft focus:text-brand"
                render={(props) => <Link {...props} href="/departments" />}
              >
                <span>Explore All Departments</span>
                <ArrowUpRight size={16} />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {mainLinks.slice(2).map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.title}
              {isActive(link.href) && (
                <motion.span
                  layoutId="navbar-active"
                  className="absolute -bottom-0.75 left-0 h-0.5 w-full rounded-full bg-linear-to-r from-[#0875F9] to-[#08BFAF]"
                />
              )}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle className="inline-flex" />

          <div className="flex items-center gap-3">
            {isPending ? (
              <div className="h-10 w-28 animate-pulse rounded-full bg-white/10" aria-hidden="true" />
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="group inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 py-1.5 pl-1.5 pr-3 text-left text-white transition hover:bg-white/15 outline-none focus-visible:ring-2 focus-visible:ring-brand-teal">
                  <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-sm font-semibold text-white ring-2 ring-white/15">
                    {user?.image ? (
                      <Image
                        src={user.image}
                        alt={user.name ?? "User avatar"}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    ) : (
                      getInitials(user?.name)
                    )}
                  </span>
                  <span className="hidden min-w-0 lg:block">
                    <span className="block max-w-28 truncate text-sm font-semibold leading-4 text-white">
                      {user?.name ?? "Account"}
                    </span>
                  </span>
                  <ChevronDown size={15} className="text-blue-100/80 transition-transform duration-200 group-data-popup-open:rotate-180" />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={14}
                  className="w-64 rounded-2xl border border-line-brand/80 bg-card p-2 shadow-2xl ring-0"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="px-3 py-2">
                      <p className="text-sm font-semibold text-ink">{user?.name ?? "CareSync user"}</p>
                      <p className="mt-1 truncate text-xs font-normal text-muted-foreground">{user?.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand">
                        {getRoleLabel(role)}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl p-3 focus:bg-brand-soft"
                    render={(props) => <Link {...props} href={dashboardHref} />}
                  >
                    <LayoutDashboard className="mr-3 size-4 text-brand" />
                    <span className="font-medium text-ink">Dashboard</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl p-3 focus:bg-brand-soft"
                    render={(props) => <Link {...props} href={appointmentsHref} />}
                  >
                    <CalendarDays className="mr-3 size-4 text-brand" />
                    <span className="font-medium text-ink">
                      {role === "operator" || role === "admin" ? "Schedule Queue" : "My Appointments"}
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl p-3 focus:bg-brand-soft"
                    render={(props) => <Link {...props} href="/profile" />}
                  >
                    <Settings className="mr-3 size-4 text-brand" />
                    <span className="font-medium text-ink">Profile Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl p-3 text-destructive focus:bg-destructive/10 focus:text-destructive"
                    onClick={handleLogout}
                    disabled={isSigningOut}
                  >
                    <LogOut className="mr-3 size-4" />
                    <span className="font-medium">{isSigningOut ? "Signing out..." : "Logout"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button
                  variant="ghost"
                  nativeButton={false}
                  render={<Link href="/login" />}
                  className="rounded-full px-5 font-semibold text-white hover:bg-white/10 hover:text-white py-5"
                >
                  Login
                </Button>

                <Button
                  nativeButton={false}
                  render={<Link href="/register" />}
                  className="group rounded-full bg-linear-to-r from-[#0875F9] to-[#08BFAF] px-6 font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 hover:shadow-blue-500/40 border-0 py-5"
                >
                  Register
                  <ArrowUpRight
                    size={16}
                    className="ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Button>
              </>
            )}
          </div>

          <div className="xl:hidden flex items-center gap-2">
            <Sheet>
              <SheetTrigger
                aria-label="Open navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
              >
                <Menu size={23} />
              </SheetTrigger>

              <SheetContent
                side="right"
                className="w-80 border-l border-line bg-card p-0 sm:w-95"
              >
                <SheetHeader className="border-b border-line p-6 text-left">
                  <SheetTitle className="text-ink">
                    <span className="flex items-center gap-2">
                      <Image
                        src="/logo/CareSync.png"
                        alt="CareSync"
                        width={40}
                        height={40}
                        className="h-10 w-10 object-contain"
                      />
                      <span className="text-xl font-bold text-foreground">
                        Care<span className="text-[#08BFAF]">Sync</span>
                      </span>
                    </span>
                  </SheetTitle>
                  <SheetDescription className="text-muted-foreground">
                    Your Health. Our Priority.
                  </SheetDescription>
                </SheetHeader>

                <div className="flex flex-col gap-6 overflow-y-auto p-6">

                  <div className="flex flex-col gap-2">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                      Main Menu
                    </p>

                    {mainLinks.map((link) => (
                      <SheetClose
                        key={link.href}
                        nativeButton={false}
                        render={
                          <Link
                            href={link.href}
                            className={cn(
                              "rounded-xl px-4 py-3 text-sm font-semibold transition",
                              isActive(link.href)
                                ? "bg-brand-soft text-brand"
                                : "text-foreground/85 hover:bg-accent-soft",
                            )}
                          />
                        }
                      >
                        {link.title}
                      </SheetClose>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                      Clinics & Departments
                    </p>

                    {departmentLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <SheetClose
                          key={item.title}
                          nativeButton={false}
                          render={
                            <Link
                              href={item.href}
                              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 transition hover:bg-brand-soft hover:text-brand"
                            />
                          }
                        >
                          <Icon size={18} className="text-brand" />
                          {item.title}
                        </SheetClose>
                      );
                    })}

                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link
                          href="/departments"
                          className="mt-1 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-3 text-sm font-semibold text-brand"
                        />
                      }
                    >
                      <span>View All Departments</span>
                      <ArrowUpRight size={16} />
                    </SheetClose>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-line pt-4">
                    {isAuthenticated ? (
                      <>
                        <SheetClose
                          nativeButton={false}
                          render={
                            <Link
                              href={dashboardHref}
                              className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-ink hover:bg-brand-soft hover:text-brand"
                            />
                          }
                        >
                          <LayoutDashboard size={18} className="text-brand" />
                          Dashboard
                        </SheetClose>
                        <SheetClose
                          nativeButton={false}
                          render={
                            <Link
                              href={appointmentsHref}
                              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground/85 hover:bg-brand-soft hover:text-brand"
                            />
                          }
                        >
                          <CalendarDays size={18} className="text-brand" />
                          {role === "operator" || role === "admin" ? "Schedule Queue" : "My Appointments"}
                        </SheetClose>
                        <SheetClose
                          nativeButton={false}
                          render={
                            <Link
                              href="/profile"
                              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground/85 hover:bg-brand-soft hover:text-brand"
                            />
                          }
                        >
                          <Settings size={18} className="text-brand" />
                          Profile Settings
                        </SheetClose>
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={isSigningOut}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-destructive hover:bg-destructive/10"
                        >
                          <LogOut size={18} />
                          {isSigningOut ? "Signing out..." : "Logout"}
                        </button>
                      </>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <SheetClose
                          nativeButton={false}
                          render={
                            <Link
                              href="/login"
                              className="inline-flex h-11 items-center justify-center rounded-xl border border-line-brand text-sm font-semibold text-ink hover:bg-accent-soft"
                            />
                          }
                        >
                          Login
                        </SheetClose>
                        <SheetClose
                          nativeButton={false}
                          render={
                            <Link
                              href="/register"
                              className="inline-flex h-11 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white hover:bg-brand-hover"
                            />
                          }
                        >
                          Register
                        </SheetClose>
                      </div>
                    )}
                  </div>

                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </motion.header>
  );
}
