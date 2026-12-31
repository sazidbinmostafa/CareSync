import Link from "next/link";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 pb-16 pt-28 sm:px-6">
      <Card className="w-full max-w-md rounded-3xl border-line bg-card py-0 shadow-xl shadow-brand/5">
        <CardContent className="p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <ShieldCheck className="size-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-ink">Password Reset</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Self-service email password reset requires a configured SMTP/email provider on this
            deployment. Contact CareSync support from your registered email address and an
            administrator will help restore access securely.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button
              nativeButton={false}
              render={<a href="mailto:support@caresync.health?subject=Password%20Reset%20Request" />}
              className="h-11 rounded-xl bg-brand text-white hover:bg-brand-hover"
            >
              <Mail className="mr-2 size-4" />
              Contact Support
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/login" />}
              variant="outline"
              className="h-11 rounded-xl border-line"
            >
              <ArrowLeft className="mr-2 size-4" />
              Back to Sign In
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
