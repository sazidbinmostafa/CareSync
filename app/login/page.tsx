import Link from "next/link";
import { LogIn } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="Sign In"
        title="Welcome back to CareSync."
        description="Authentication will be connected in Phase 2. For now, this route is ready so navigation works across the app."
      />

      <section className="container mx-auto px-5 pb-16 sm:px-8 sm:pb-20">
        <Card className="mx-auto max-w-xl rounded-2xl border-slate-100 py-0 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF6FF] text-[#0875F9]">
              <LogIn className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#09265C]">Sign-in is coming soon</h2>
            <p className="mt-3 text-sm leading-7 text-[#58768D]">
              Better Auth integration is planned for the next phase. You can continue exploring
              doctors and departments in the meantime.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                nativeButton={false}
                render={<Link href="/register" />}
                className="h-11 rounded-xl bg-[#0875F9] px-6 text-white hover:bg-[#0666DD]"
              >
                Create Account
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/doctors" />}
                variant="outline"
                className="h-11 rounded-xl border-blue-200 px-6 text-[#09265C] hover:bg-blue-50 hover:text-[#09265C]"
              >
                Browse Doctors
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}