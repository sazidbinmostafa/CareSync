"use client";

import type { StatusSlice } from "@/types/dashboard";

export function StatusDonutChart({
  slices,
  totalLabel = "Appointments",
}: {
  slices: StatusSlice[];
  totalLabel?: string;
}) {
  const total = slices.reduce((sum, item) => sum + item.count, 0);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const gap = total > 0 ? 4 : 0;

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
      <div className="relative size-44 shrink-0">
        <svg viewBox="0 0 180 180" className="size-full -rotate-90">
          <circle
            cx={90}
            cy={90}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={18}
          />
          {total > 0
            ? slices
                .filter((s) => s.count > 0)
                .map((slice) => {
                  const fraction = slice.count / total;
                  const dash = fraction * circumference;
                  const segment = (
                    <circle
                      key={slice.status}
                      cx={90}
                      cy={90}
                      r={radius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={18}
                      strokeDasharray={`${Math.max(dash - gap, 0)} ${circumference}`}
                      strokeDashoffset={-offset}
                      className="transition-all duration-500"
                    />
                  );
                  offset += dash;
                  return segment;
                })
            : null}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-bold tracking-tight text-[#09265C] dark:text-foreground">
            {total}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">{totalLabel}</span>
        </div>
      </div>

      <ul className="w-full max-w-56 space-y-3">
        {slices.map((slice) => (
          <li key={slice.status} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2.5 font-medium text-foreground">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
              {slice.label}
            </span>
            <span className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{slice.count}</span> ({slice.percentage}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
