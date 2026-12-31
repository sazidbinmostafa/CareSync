import Link from "next/link";
import { Stethoscope } from "lucide-react";

import { AssistantChat } from "@/components/assistant/assistant-chat";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";

export default function AssistantPage() {
  return (
    <main className="bg-background">
      <PageIntro
        eyebrow="AI Health Assistant"
        title="Guidance to the right specialist."
        description="Describe your symptoms or questions and get structured, safety-first guidance along with suggested CareSync departments to book."
        align="left"
        actions={
          <div className="flex flex-wrap gap-3">
            <Button
              nativeButton={false}
              render={<Link href="/departments" />}
              className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
            >
              <Stethoscope className="mr-2 size-4" /> Browse Departments
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/doctors" />}
              variant="outline"
              className="h-11 rounded-xl border-line-brand px-6 text-brand hover:bg-brand-soft hover:text-brand"
            >
              Find a Specialist
            </Button>
          </div>
        }
      />

      <section className="container mx-auto px-5 py-14 sm:px-8 sm:py-16">
        <AssistantChat />
      </section>
    </main>
  );
}
