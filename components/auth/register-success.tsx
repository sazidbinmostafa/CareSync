"use client";

import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function RegisterSuccess({
  onReset,
}: {
  onReset: () => void;
}) {
  return (
    <main className="min-h-screen px-4 pb-16 pt-28 sm:px-6">
      <div className="mx-auto flex min-h-[65vh] max-w-lg items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-blue-950/5 sm:p-10"
        >
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <CheckCircle2 className="size-9" />
          </div>

          <h1 className="text-2xl font-bold text-[#09265C]">You&apos;re all set!</h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your registration form has been completed. This is currently a UI demonstration,
            so no account has been created.
          </p>

          <Button
            onClick={onReset}
            className="mt-8 h-12 w-full rounded-xl bg-[#0875F9] text-white hover:bg-[#0665DC]"
          >
            Back to registration
          </Button>
        </motion.div>
      </div>
    </main>
  );
}