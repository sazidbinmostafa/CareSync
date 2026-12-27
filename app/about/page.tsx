import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const values = [
  {
    title: "Trusted connections",
    description: "We help patients discover verified specialists with clarity and confidence.",
  },
  {
    title: "Simple experiences",
    description: "From discovery to booking, CareSync is designed to reduce friction in healthcare.",
  },
  {
    title: "Patient-first care",
    description: "Every feature is built around making healthcare feel more accessible and human.",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-white">
      <PageIntro
        eyebrow="About CareSync"
        title="Healthcare access, made clearer and more connected."
        description="CareSync is built to help people find the right specialists, book appointments with confidence, and navigate their care journey more easily."
        actions={
          <>
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              className="h-11 rounded-xl bg-[#0875F9] px-6 text-white hover:bg-[#0666DD]"
            >
              Find a Specialist
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/contact" />}
              variant="outline"
              className="h-11 rounded-xl border-blue-200 px-6 text-[#09265C] hover:bg-blue-50 hover:text-[#09265C]"
            >
              Contact Us
            </Button>
          </>
        }
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {values.map((value) => (
            <Card key={value.title} className="rounded-2xl border-slate-100 py-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-[#09265C]">{value.title}</h2>
                <p className="mt-3 text-sm leading-7 text-[#58768D]">{value.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}