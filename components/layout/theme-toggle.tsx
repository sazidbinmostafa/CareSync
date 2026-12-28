"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

function emptySubscribe() {
  return () => {};
}

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();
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
