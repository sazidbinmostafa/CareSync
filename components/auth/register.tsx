"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { signUp, useSession } from "@/lib/auth-client";
import { RegisterBrandPanel } from "@/components/auth/register-brand-panel";
import {
  passwordRules,
  roleOptions,
  strengthLabels,
  type RegisterFormData,
  type UserRole,
} from "@/components/auth/register-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

export function Register() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [role, setRole] = useState<UserRole>("patient");
  const [formData, setFormData] = useState<RegisterFormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect users who already have an active session.
  useEffect(() => {
    if (isPending || !session?.user) return;

    if (session.user.isBlocked) {
      router.replace("/account-blocked");
      return;
    }

    router.replace(getDashboardPath(session.user.role as UserRole));
  }, [isPending, session, router]);

  const updateField = (field: keyof RegisterFormData, value: string) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const passwordChecks = useMemo(
    () => passwordRules.map((rule) => rule.test(formData.password)),
    [formData.password],
  );

  const passwordStrength = passwordChecks.filter(Boolean).length;
  const strengthLabel = strengthLabels[passwordStrength];
  const strengthColor =
    passwordStrength >= 3 ? "text-teal-ink" : "text-amber-600";

  const nameValid = formData.name.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const passwordValid = passwordChecks.every(Boolean);
  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const formValid =
    nameValid && emailValid && passwordValid && passwordsMatch;

  const handleBlur = (field: string) => {
    setTouched((previous) => ({ ...previous, [field]: true }));
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (!formValid) {
      toast.error("Please check your information and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role,
      });

      if (error) {
        toast.error(
          error.message || "Unable to create your account. Please try again.",
        );
        return;
      }

      if (!data?.user) {
        toast.error("Account creation failed. Please try again.");
        return;
      }

      toast.success("Your CareSync account has been created!");

      router.replace(getDashboardPath(data.user.role as UserRole));
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prevent registration form from appearing during session verification.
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
        <RegisterBrandPanel />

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
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Join CareSync and experience a smarter way to manage healthcare.
              </p>
            </div>

            <form onSubmit={handleRegister} className="flex-1 space-y-6">
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-ink">
                  Choose your account type
                </Label>

                <div className="grid grid-cols-2 gap-3">
                  {roleOptions.map((item) => {
                    const Icon = item.icon;
                    const selected = role === item.value;

                    return (
                      <motion.button
                        key={item.value}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setRole(item.value)}
                        className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-colors ${
                          selected
                            ? item.value === "patient"
                              ? "border-brand bg-brand-soft ring-2 ring-blue-100"
                              : "border-[#08BFAF] bg-teal-soft ring-2 ring-teal-100"
                            : "border-line bg-card hover:border-brand/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                              item.value === "patient"
                                ? "bg-blue-100 text-brand"
                                : "bg-teal-100 text-[#079E91]"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>

                          <AnimatePresence>
                            {selected && (
                              <motion.div
                                initial={{ scale: 0, rotate: -45 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0 }}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white"
                              >
                                <Check className="h-4 w-4" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <p className="mt-3 text-sm font-bold text-ink">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {item.description}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  {role === "operator" && (
                    <motion.p
                      key="operator-note"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden rounded-xl bg-teal-soft px-4 py-3 text-xs leading-5 text-teal-800"
                    >
                      Professional accounts require administrator verification
                      before accessing doctor-related features.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold text-foreground/85">
                  Full name
                </Label>

                <div className="relative">
                  <UserRound className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80" />

                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    onBlur={() => handleBlur("name")}
                    className="h-12 rounded-xl border-line pl-11 pr-10 focus-visible:border-brand focus-visible:ring-[#0875F9]/20"
                  />

                  {formData.name.length > 0 && (
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      {nameValid ? (
                        <CheckCircle2 className="size-4 text-teal-500" />
                      ) : (
                        <X className="size-4 text-rose-400" />
                      )}
                    </div>
                  )}
                </div>

                {touched.name && !nameValid && (
                  <p className="text-xs text-rose-500">
                    Please enter at least 2 characters.
                  </p>
                )}
              </div>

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
                <Label htmlFor="password" className="text-sm font-semibold text-foreground/85">
                  Password
                </Label>

                <div className="relative">
                  <LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80" />

                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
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
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>

                <AnimatePresence>
                  {formData.password.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden pt-2"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          Password strength
                        </span>
                        <span className={`text-xs font-semibold ${strengthColor}`}>
                          {strengthLabel}
                        </span>
                      </div>

                      <div className="flex gap-1.5">
                        {passwordRules.map((rule, index) => (
                          <motion.div
                            key={rule.label}
                            initial={false}
                            animate={{
                              backgroundColor:
                                index < passwordStrength ? "#08BFAF" : "#E2E8F0",
                            }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="h-1.5 flex-1 rounded-full"
                          />
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                        {passwordRules.map((rule, index) => (
                          <div key={rule.label} className="flex items-center gap-2">
                            {passwordChecks[index] ? (
                              <CheckCircle2 className="size-3.5 shrink-0 text-teal-500" />
                            ) : (
                              <div className="size-3.5 shrink-0 rounded-full border border-line" />
                            )}

                            <span
                              className={`text-[11px] ${
                                passwordChecks[index]
                                  ? "text-teal-ink"
                                  : "text-muted-foreground/80"
                              }`}
                            >
                              {rule.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {touched.password && !passwordValid && (
                  <p className="text-xs text-rose-500">
                    Your password must meet all four requirements.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-semibold text-foreground/85">
                  Confirm password
                </Label>

                <div className="relative">
                  <LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80" />

                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={(event) => updateField("confirmPassword", event.target.value)}
                    onBlur={() => handleBlur("confirmPassword")}
                    className="h-12 rounded-xl border-line pl-11 pr-12 focus-visible:border-brand focus-visible:ring-[#0875F9]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((previous) => !previous)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/80 transition-colors hover:text-brand"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>

                {formData.confirmPassword.length > 0 && (
                  <p
                    className={`flex items-center gap-1.5 text-xs ${
                      passwordsMatch ? "text-teal-ink" : "text-rose-500"
                    }`}
                  >
                    {passwordsMatch ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : (
                      <X className="size-3.5" />
                    )}
                    {passwordsMatch
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </p>
                )}

                {touched.confirmPassword && !passwordsMatch && (
                  <p className="text-xs text-rose-500">
                    Please confirm your password correctly.
                  </p>
                )}
              </div>

              <p className="text-xs leading-6 text-muted-foreground">
                By creating an account, you agree to our{" "}
                <Link href="/terms" className="font-semibold text-brand hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-semibold text-brand hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="group h-12 w-full rounded-xl bg-brand text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-brand-hover hover:shadow-blue-500/30 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Create account
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-bold text-brand hover:underline">
                  Sign in
                </Link>
              </p>
            </form>

            <div className="mt-auto flex items-center justify-center gap-2 border-t border-line pt-6 text-xs text-muted-foreground/80">
              <ShieldCheck className="size-4 text-teal-500" />
              Your information is handled with care.
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
