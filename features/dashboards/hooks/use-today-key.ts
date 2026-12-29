"use client";

import { useSyncExternalStore } from "react";
import {
  FALLBACK_DATE_KEY,
  toDateKey,
} from "@/features/dashboards/utils/date-time";

const emptySubscribe = () => () => {};

function getServerTodaySnapshot(): string {
  return FALLBACK_DATE_KEY;
}

function getClientTodaySnapshot(): string {
  return toDateKey(new Date());
}

export function useTodayKey(): string {
  return useSyncExternalStore(
    emptySubscribe,
    getClientTodaySnapshot,
    getServerTodaySnapshot,
  );
}