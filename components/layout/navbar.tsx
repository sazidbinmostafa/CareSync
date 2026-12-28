"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Brain,
  BrainCircuit,
  ChevronDown,
  HeartPulse,
  Menu,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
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
  { title: "Psychiatry", href: "/departments?category=Psychiatry", icon: Brain },
  { title: "Cardiology", href: "/departments?category=Cardiology", icon: HeartPulse },
  { title: "Dermatology", href: "/departments?category=Dermatology", icon: Activity },
  { title: "Neurology", href: "/departments?category=Neurology", icon: BrainCircuit },
  { title: "General Medicine", href: "/departments?category=General Medicine", icon: Stethoscope },
] as const;

const mainLinks = [
  { title: "Home", href: "/" },
  { title: "Find Specialists", href: "/doctors" },
  { title: "About", href: "/about" },
  { title: "Contact", href: "/contact" },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const linkClass = (href: string) =>
    cn(
      "relative flex items-center gap-1 py-2 text-sm font-medium transition-colors duration-200",
      isActive(href) ? "text-white" : "text-blue-100/80 hover:text-white",
    );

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
          className="relative z-10 flex h-12 w-40 shrink-0 items-center gap-1"
        >
          <Image
            src="/logo/CareSync.png"
            alt="CareSync"
            width={176}
            height={48}
            priority
            className="h-auto max-h-11 w-auto object-contain"
          />
          <h3 className="text-white text-2xl font-bold">Care<span className="text-[#08BFAF]">Sync</span></h3>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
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
            ><Link href="/departments" className={linkClass("/departments")}>
                Departments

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
              className="w-60 rounded-2xl border border-line-brand/80 bg-card p-2 shadow-2xl ring-0"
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
          <ThemeToggle className="hidden md:inline-flex" />
          <div className="hidden items-center gap-3 md:flex">
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href="/login" />}
              className="rounded-full px-5 font-semibold text-white hover:bg-white/10 hover:text-white py-5"
            >
              Sign In
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/register" />}
              className="group rounded-full bg-linear-to-r from-[#0875F9] to-[#08BFAF] px-6 font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 hover:shadow-blue-500/40 border-0 py-5"
            >
              Get Started
              <ArrowUpRight
                size={16}
                className="ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle className="md:hidden" />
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
                    <span className="relative h-10 w-full flex items-center">
                      <Image
                        src="/logo/CareSync.png"
                        alt="CareSync"
                        fill
                        sizes="144px"
                        className="object-contain object-left"
                      />
                      <p className="text-foreground text-xl font-bold ml-14">Care<span className="text-[#08BFAF]">Sync</span></p>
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
                      Departments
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

                  <div className="mt-auto flex flex-col gap-3 border-t border-line pt-6 md:hidden">
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link
                          href="/login"
                          className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-line-brand px-4 font-semibold text-ink transition hover:bg-accent-soft"
                        />
                      }
                    >
                      <UserRound size={17} className="mr-2" />
                      Sign In
                    </SheetClose>

                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link
                          href="/register"
                          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-linear-to-r from-[#0875F9] to-[#08BFAF] px-4 font-semibold text-white transition"
                        />
                      }
                    >
                      Get Started
                      <ArrowUpRight size={17} className="ml-2" />
                    </SheetClose>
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