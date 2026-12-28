"use client";

import { useSyncExternalStore } from "react";

import { toDateKey } from "@/features/dashboards/utils/date-time";

const emptySubscribe = () => () => {};

function getServerTodaySnapshot(): string | null {
  return null;
}

function getClientTodaySnapshot(): string {
  return toDateKey(new Date());
}

/**
 * Hydration-safe current date key. Returns `null` during SSR and initial hydration,
 * then resolves to the browser's local date without setState-in-effect.
 */
export function useTodayKey(): string | null {
  return useSyncExternalStore(
    emptySubscribe,
    getClientTodaySnapshot,
    getServerTodaySnapshot,
  );
}
