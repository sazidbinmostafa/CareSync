import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  align?: "left" | "center";
  actions?: ReactNode;
};

export function PageIntro({
  eyebrow,
  title,
  description,
  align = "center",
  actions,
}: PageIntroProps) {
  return (
    <section className="border-b border-line-brand/70 bg-linear-to-b from-surface to-background">
      <div
        className={cn(
          "container mx-auto px-5 pb-14 pt-32 sm:px-8 sm:pb-16 sm:pt-36",
          align === "center" ? "text-center" : "text-left",
        )}
      >
        <Badge className="rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand shadow-sm hover:bg-accent-soft">
          {eyebrow}
        </Badge>
        <h1
          className={cn(
            "mt-6 text-4xl font-bold tracking-tight text-ink sm:text-5xl",
            align === "center" ? "mx-auto max-w-3xl" : "max-w-3xl",
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "mt-5 max-w-2xl text-base leading-8 text-ink-body sm:text-lg",
            align === "center" ? "mx-auto" : "",
          )}
        >
          {description}
        </p>
        {actions ? (
          <div
            className={cn(
              "mt-8 flex flex-col gap-3 sm:flex-row",
              align === "center" ? "justify-center" : "",
            )}
          >
            {actions}
          </div>
        ) : null}
      </div>
    </section>
  );
}