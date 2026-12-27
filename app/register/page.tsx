import Link from "next/link";
import { UserPlus } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="Get Started"
        title="Create your CareSync account."
        description="Registration will be connected in Phase 2. This placeholder keeps navigation working and sets the stage for onboarding."
      />

      <section className="container mx-auto px-5 pb-16 sm:px-8 sm:pb-20">
        <Card className="mx-auto max-w-xl rounded-2xl border-slate-100 py-0 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF6FF] text-[#0875F9]">
              <UserPlus className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#09265C]">Account creation is coming soon</h2>
            <p className="mt-3 text-sm leading-7 text-[#58768D]">
              We�ll add secure sign-up and role-based onboarding in the auth phase. Until then, you
              can explore the CareSync experience.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                nativeButton={false}
                render={<Link href="/login" />}
                className="h-11 rounded-xl bg-[#0875F9] px-6 text-white hover:bg-[#0666DD]"
              >
                Sign In
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/" />}
                variant="outline"
                className="h-11 rounded-xl border-blue-200 px-6 text-[#09265C] hover:bg-blue-50 hover:text-[#09265C]"
              >
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}