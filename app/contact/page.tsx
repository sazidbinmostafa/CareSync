import Link from "next/link";
import { ArrowRight, Clock3, Mail, MapPin } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const contactCards = [
  {
    icon: Mail,
    title: "Email",
    detail: "support@caresync.health",
    note: "For general questions and support.",
  },
  {
    icon: MapPin,
    title: "Coverage",
    detail: "Connecting patients and specialists",
    note: "Find care across multiple departments.",
  },
  {
    icon: Clock3,
    title: "Response",
    detail: "We�ll get back to you soon",
    note: "Support details can be expanded in Phase 2+.",
  },
];

export default function ContactPage() {
  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="Contact"
        title="We�re here to help."
        description="Have a question about CareSync? Reach out and we�ll point you in the right direction."
        align="left"
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/doctors" />}
            className="h-11 rounded-xl bg-[#0875F9] px-6 text-white hover:bg-[#0666DD]"
          >
            Book an Appointment
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        }
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {contactCards.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="rounded-2xl border-slate-100 py-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF6FF] text-[#0875F9]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-[#09265C]">{item.title}</h2>
                  <p className="mt-2 text-sm font-medium text-[#09265C]">{item.detail}</p>
                  <p className="mt-2 text-sm leading-7 text-[#58768D]">{item.note}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </main>
  );
}