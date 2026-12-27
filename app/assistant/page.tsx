import Link from "next/link";
import { ArrowRight, Bot, ShieldCheck, Sparkles } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const highlights = [
  {
    icon: Sparkles,
    title: "Guided questions",
    description: "Get help describing symptoms and understanding which specialty may fit.",
  },
  {
    icon: ShieldCheck,
    title: "Safe next steps",
    description: "The assistant will be designed to guide users toward appropriate care options.",
  },
  {
    icon: Bot,
    title: "CareSync experience",
    description: "A friendly starting point before booking with a real specialist.",
  },
];

export default function AssistantPage() {
  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="AI Health Assistant"
        title="A helpful starting point for your care journey."
        description="The CareSync assistant will help users understand symptoms and find the right next step. This page is a placeholder until the assistant flow is implemented."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/doctors" />}
            className="h-11 rounded-xl bg-[#0875F9] px-6 text-white hover:bg-[#0666DD]"
          >
            Find a Specialist
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        }
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="rounded-2xl border-slate-100 py-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF6FF] text-[#0875F9]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-[#09265C]">{item.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-[#58768D]">{item.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </main>
  );
}