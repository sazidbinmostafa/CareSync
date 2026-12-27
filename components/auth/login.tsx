"use client";

import { useState } from "react";
import Link from "next/link";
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

import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import { LoginSuccess } from "@/components/auth/login-success";
import type { LoginData } from "@/components/auth/login-data";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Login() {
  const [formData, setFormData] = useState<LoginData>({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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
      // Temporary UI demonstration until Better Auth is connected.
      await new Promise((resolve) => setTimeout(resolve, 900));

      // Never log passwords or sensitive credentials.
      console.log("CareSync Login Details:", {
        email: formData.email.trim(),
        rememberMe,
        loginAttemptAt: new Date().toISOString(),
      });

      setIsLoggedIn(true);
      toast.success("Login form submitted successfully!");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoggedIn) {
    return <LoginSuccess onReset={() => setIsLoggedIn(false)} />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7FAFF] px-4 pb-16 pt-28 sm:px-6 lg:pt-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-40 size-80 rounded-full bg-blue-200/30 blur-3xl" />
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
          <div className="flex h-full flex-col rounded-8 border border-slate-200/80 bg-white p-6 shadow-xl shadow-blue-950/5 sm:p-8 rounded-xl">
            <div className="mb-8 text-center lg:text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-semibold text-[#0875F9] shadow-sm">
                <HeartPulse className="size-4" />
                Your Health. Our Priority.
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[#09265C] sm:text-4xl">
                Welcome back!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
                Sign in to continue your CareSync experience.
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex-1 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                  Email address
                </Label>

                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    onBlur={() => handleBlur("email")}
                    className="h-12 rounded-xl border-slate-200 pl-11 pr-10 focus-visible:border-[#0875F9] focus-visible:ring-[#0875F9]/20"
                  />

                  {formData.email.length > 0 ? (
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      {emailValid ? (
                        <CheckCircle2 className="size-4 text-teal-500" />
                      ) : (
                        <X className="size-4 text-rose-400" />
                      )}
                    </div>
                  ) : null}
                </div>

                {touched.email && !emailValid ? (
                  <p className="text-xs text-rose-500">Please enter a valid email address.</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-semibold text-slate-700">
                    Password
                  </Label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#0875F9] transition-colors hover:text-[#0665DC] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(event) => updateField("password", event.target.value)}
                    onBlur={() => handleBlur("password")}
                    className="h-12 rounded-xl border-slate-200 pl-11 pr-12 focus-visible:border-[#0875F9] focus-visible:ring-[#0875F9]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-[#0875F9]"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>

                {touched.password && !passwordValid ? (
                  <p className="text-xs text-rose-500">
                    Password must contain at least 8 characters.
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  name="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                  className="size-4 border-slate-300 data-[checked]:border-[#0875F9] data-[checked]:bg-[#0875F9]"
                />

                <Label
                  htmlFor="remember"
                  className="cursor-pointer text-sm font-medium text-slate-500"
                >
                  Remember me
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="group h-12 w-full rounded-xl bg-[#0875F9] text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-[#0665DC] hover:shadow-blue-500/30 disabled:opacity-70"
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

              <p className="text-center text-sm text-slate-500">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-bold text-[#0875F9] hover:underline">
                  Create an account
                </Link>
              </p>
            </form>

            <div className="mt-auto flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400">
              <ShieldCheck className="size-4 text-teal-500" />
              Your information is protected with care.
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
