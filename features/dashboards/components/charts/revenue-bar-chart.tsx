"use client";

import { useId, useState } from "react";

import type { RevenueDatum } from "@/types/dashboard";
import { formatCompactCurrency, formatCurrency } from "@/features/dashboards/utils/date-time";
import { cn } from "@/lib/utils";

export function RevenueBarChart({
  data,
  className,
}: {
  data: RevenueDatum[];
  className?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const gradientId = useId();

  const width = 680;
  const height = 270;
  const padLeft = 58;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baseline = padTop + plotH;

  const rawMax = Math.max(...data.map((d) => d.revenue), 0);
  const niceMax = rawMax <= 0 ? 1000 : Math.ceil(rawMax / 500) * 500 * 1.1;
  const maxValue = Math.ceil(niceMax / 1000) * 1000;

  const slotW = plotW / Math.max(data.length, 1);
  const barW = Math.min(44, slotW * 0.58);

  return (
    <div className={cn("relative w-full", className)} onMouseLeave={() => setHovered(null)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full overflow-visible" role="img" aria-label="Revenue bar chart">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0875F9" />
            <stop offset="100%" stopColor="#08BFAF" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = baseline - plotH * ratio;
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="var(--border)"
                strokeDasharray={ratio === 0 ? undefined : "4 4"}
                strokeWidth={1}
              />
              <text
                x={padLeft - 10}
                y={y + 3.5}
                textAnchor="end"
                className="text-[11px]"
                style={{ fill: "var(--muted-foreground)" }}
              >
                {formatCompactCurrency(maxValue * ratio)}
              </text>
            </g>
          );
        })}

        {data.map((item, index) => {
          const barH = (item.revenue / maxValue) * plotH;
          const x = padLeft + slotW * index + (slotW - barW) / 2;
          const y = baseline - barH;
          const isHovered = hovered === index;

          return (
            <g key={item.fullLabel}>
              <rect
                x={padLeft + slotW * index}
                y={padTop}
                width={slotW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHovered(index)}
              />
              {item.revenue > 0 ? (
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(barH, 4)}
                  rx={8}
                  ry={8}
                  fill={`url(#${gradientId})`}
                  opacity={hovered === null || isHovered ? 1 : 0.45}
                  onMouseEnter={() => setHovered(index)}
                  style={{ transition: "y 0.4s ease, height 0.4s ease, opacity 0.2s ease" }}
                />
              ) : (
                <rect
                  x={x}
                  y={baseline - 3}
                  width={barW}
                  height={3}
                  rx={2}
                  fill="var(--border)"
                />
              )}
              <text
                x={padLeft + slotW * index + slotW / 2}
                y={height - 10}
                textAnchor="middle"
                className="text-[11px] font-medium"
                style={{ fill: isHovered ? "#0875F9" : "var(--muted-foreground)" }}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered !== null && data[hovered] ? (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-line bg-popover px-3.5 py-2.5 text-xs shadow-lg ring-1 ring-foreground/5"
          style={{
            left: `${Math.min(88, Math.max(12, ((padLeft + slotW * hovered + slotW / 2) / width) * 100))}%`,
          }}
        >
          <p className="font-semibold text-foreground">{data[hovered].fullLabel}</p>
          <p className="mt-1 text-sm font-bold text-brand">{formatCurrency(data[hovered].revenue)}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {data[hovered].count} completed consultation{data[hovered].count === 1 ? "" : "s"}
          </p>
        </div>
      ) : null}
    </div>
  );
}
