import Link from "next/link";
import { Bot, ShieldCheck, Sparkles, Stethoscope, AlertTriangle } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const limits = [
  { icon: AlertTriangle, title: "Not a diagnosis tool", description: "This assistant does not provide medical diagnosis or emergency guidance." },
  { icon: ShieldCheck, title: "Requires real configuration", description: "AI responses need a configured backend AI provider (GEMINI_API_KEY) and a mounted assistant endpoint." },
  { icon: Sparkles, title: "What it will do when enabled", description: "Help patients describe symptoms clearly and suggest the right CareSync department or specialist to book." },
];

export default function AssistantPage() {
  return (
    <main className="bg-card">
      <PageIntro
        eyebrow="AI Health Assistant"
        title="Assistant is not enabled yet."
        description="CareSync’s AI assistant is intentionally disabled until a real AI provider is configured. It will never guess medical advice or use fake responses."
        align="left"
        actions={
          <div className="flex flex-wrap gap-3">
            <Button nativeButton={false} render={<Link href="/departments" />} className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover">
              <Stethoscope className="mr-2 size-4" /> Browse Departments
            </Button>
            <Button nativeButton={false} render={<Link href="/doctors" />} variant="outline" className="h-11 rounded-xl border-line-brand px-6 text-brand hover:bg-brand-soft hover:text-brand">
              Find a Specialist
            </Button>
          </div>
        }
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-3xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
            <CardContent className="p-8 sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Bot className="h-7 w-7" />
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand">Configuration status</p>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">Honest unavailable state</h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-ink-body">
                The backend assistant module exists as stubs, but there is no active AI integration configured for this environment. To enable it safely, the server needs a valid <code className="rounded bg-surface px-1.5 py-0.5 text-sm">GEMINI_API_KEY</code>, an assistant route/controller wired through the real backend, and medical-safety response rules.
              </p>
              <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-5 text-sm leading-7 text-amber-900 dark:text-amber-200">
                <p className="font-semibold">For now, use real CareSync features:</p>
                <p className="mt-1">Browse departments, search verified specialists, and book an available appointment slot.</p>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {limits.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="rounded-2xl border-line bg-surface py-0 shadow-sm dark:shadow-black/10">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card text-brand ring-1 ring-line-brand/60">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                        <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
