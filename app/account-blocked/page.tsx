
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { ShieldBan } from "lucide-react";

import { Button } from "@/components/ui/button";
import { apiServerFetch } from "@/lib/api-server";
import { ApiError } from "@/lib/api-fetch";
import { auth } from "@/lib/auth";

type UserRole = "patient" | "operator" | "admin";

type UserProfile = {
  id: string;
  role: UserRole;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

async function AccountBlockedContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login?callbackURL=/account-blocked");
  }

  const role = session.user.role as UserRole;

  if (role !== "patient" && role !== "operator") {
    redirect("/");
  }

  try {
    await apiServerFetch<ApiResponse<UserProfile>>("/users/me", {
      auth: true,
    });

    // Active users should return to their own dashboard.
    if (role === "patient") redirect("/dashboard/patient");
    if (role === "operator") redirect("/dashboard/operator");

    redirect("/");
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      // Blocked patients and operators can view this page.
    } else {
      throw error;
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10">
          <ShieldBan className="size-8 text-destructive" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            Account temporarily suspended
          </h1>

          <p className="text-muted-foreground">
            Your CareSync account has been restricted. You cannot access your
            dashboard while your account is blocked. Please contact the
            CareSync administration team for assistance.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/" />}
          size="lg"
          variant="outline"
          className="h-12 rounded-xl border-line-brand bg-card px-7 text-base font-semibold text-ink hover:bg-brand-soft hover:text-ink"
        >
          Return To Home
        </Button>
      </div>
    </main>
  );
}

function AccountBlockedFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="h-64 w-full max-w-md animate-pulse rounded-2xl bg-muted" />
    </main>
  );
}

export default function AccountBlockedPage() {
  return (
    <Suspense fallback={<AccountBlockedFallback />}>
      <AccountBlockedContent />
    </Suspense>
  );
}
