"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { signIn, signOut, useSession } from "@/lib/auth-client";
import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import type { LoginData } from "@/components/auth/login-data";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type UserRole = "patient" | "operator" | "admin";

function getDashboardPath(role?: string): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "operator":
      return "/dashboard/operator";
    case "patient":
      return "/dashboard/patient";
    default:
      return "/";
  }
}

export function Login() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [formData, setFormData] = useState<LoginData>({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect users who already have an active session.
  useEffect(() => {
    if (isPending || !session?.user) return;

    const user = session.user;

    if (user.isBlocked) {
      router.replace("/account-blocked");
      return;
    }

    router.replace(getDashboardPath(user?.role as UserRole));
  }, [isPending, session, router]);

  const updateField = (field: keyof LoginData, value: string) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const passwordValid = formData.password.length >= 8;
  const formValid = emailValid && passwordValid;

  const handleBlur = (field: string) => {
    setTouched((previous) => ({ ...previous, [field]: true }));
  };

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTouched({ email: true, password: true });

    if (!formValid) {
      toast.error("Please enter a valid email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe,
      });

      if (error) {
        toast.error(error.message || "Unable to sign in. Please try again.");
        return;
      }

      if (!data?.user) {
        toast.error("Unable to retrieve your account information.");
        return;
      }

      if (data.user.isBlocked) {
        await signOut();
        toast.error("Your account is blocked. Please contact support.");
        return;
      }

      toast.success("Welcome back to CareSync!");

      router.replace(getDashboardPath(data.user.role as UserRole));
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prevent the login form from appearing while checking authentication.
  if (isPending || session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
          <p className="text-sm text-muted-foreground">
            Checking your account...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7FAFF] px-4 pb-16 pt-28 sm:px-6 lg:pt-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-40 size-80 rounded-full bg-brand/15 blur-3xl dark:bg-brand/10" />
        <div className="absolute -right-32 top-72 size-96 rounded-full bg-teal-200/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-72 rounded-full bg-blue-100/40 blur-3xl" />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl items-stretch gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <LoginBrandPanel />

        <motion.section
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="mx-auto flex h-full w-full max-w-xl flex-col"
        >
          <div className="flex h-full flex-col rounded-xl border border-line/80 bg-card p-6 shadow-xl shadow-brand/5 sm:p-8">
            <div className="mb-8 text-center lg:text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand shadow-sm">
                <HeartPulse className="size-4" />
                Your Health. Our Priority.
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Welcome back!
              </h2>

              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Sign in to continue your CareSync experience.
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex-1 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-foreground/85">
                  Email address
                </Label>

                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80" />

                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    onBlur={() => handleBlur("email")}
                    className="h-12 rounded-xl border-line pl-11 pr-10 focus-visible:border-brand focus-visible:ring-[#0875F9]/20"
                  />

                  {formData.email.length > 0 && (
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      {emailValid ? (
                        <CheckCircle2 className="size-4 text-teal-500" />
                      ) : (
                        <X className="size-4 text-rose-400" />
                      )}
                    </div>
                  )}
                </div>

                {touched.email && !emailValid && (
                  <p className="text-xs text-rose-500">
                    Please enter a valid email address.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-semibold text-foreground/85">
                    Password
                  </Label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-brand transition-colors hover:text-brand-hover hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80" />

                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(event) => updateField("password", event.target.value)}
                    onBlur={() => handleBlur("password")}
                    className="h-12 rounded-xl border-line pl-11 pr-12 focus-visible:border-brand focus-visible:ring-[#0875F9]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/80 transition-colors hover:text-brand"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>

                {touched.password && !passwordValid && (
                  <p className="text-xs text-rose-500">
                    Password must contain at least 8 characters.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  name="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                  className="size-4 border-line data-checked:border-brand data-checked:bg-brand"
                />

                <Label
                  htmlFor="remember"
                  className="cursor-pointer text-sm font-medium text-muted-foreground"
                >
                  Remember me
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="group h-12 w-full rounded-xl bg-brand text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-brand-hover hover:shadow-blue-500/30 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign in to CareSync
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-bold text-brand hover:underline">
                  Create an account
                </Link>
              </p>
            </form>

            <div className="mt-auto flex items-center justify-center gap-2 border-t border-line pt-6 text-xs text-muted-foreground/80">
              <ShieldCheck className="size-4 text-teal-500" />
              Your information is protected with care.
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
