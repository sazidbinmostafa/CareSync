"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

function useMounted() {
  // Avoid hydration mismatch for theme-dependent UI without setState-in-effect.
  return typeof window !== "undefined";
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isLight = mounted && resolvedTheme === "light";

  return (
    <button
      type="button"
      aria-label={isLight ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isLight ? "dark" : "light")}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 outline-none focus-visible:ring-2 focus-visible:ring-teal-300",
        className,
      )}
    >
      <Sun className={cn("size-4.5 transition-all", mounted && isLight ? "-rotate-90 scale-0" : "rotate-0 scale-100")} />
      <Moon className={cn("absolute size-4.5 transition-all", mounted && isLight ? "rotate-0 scale-100" : "rotate-90 scale-0")} />
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}
