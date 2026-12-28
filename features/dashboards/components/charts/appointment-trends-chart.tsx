"use client";

import { useId, useState } from "react";

import type { TrendsDatum } from "@/features/dashboards/services/dashboard-service";
import { cn } from "@/lib/utils";

export function AppointmentTrendsChart({
  data,
  className,
}: {
  data: TrendsDatum[];
  className?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const gradientId = useId();

  const width = 680;
  const height = 270;
  const padLeft = 38;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baseline = padTop + plotH;

  const rawMax = Math.max(...data.map((d) => d.total), 4);
  const maxValue = Math.ceil(rawMax / 5) * 5;

  const pointX = (index: number) =>
    data.length <= 1 ? padLeft + plotW / 2 : padLeft + (plotW * index) / (data.length - 1);
  const pointY = (value: number) => baseline - (value / maxValue) * plotH;

  const totalPoints = data.map((d, i) => `${pointX(i)},${pointY(d.total)}`).join(" ");
  const completedPoints = data.map((d, i) => `${pointX(i)},${pointY(d.completed)}`).join(" ");
  const areaPath = `M ${pointX(0)} ${baseline} L ${data
    .map((d, i) => `${pointX(i)} ${pointY(d.total)}`)
    .join(" L ")} L ${pointX(data.length - 1)} ${baseline} Z`;

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#0875F9]" /> All bookings
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#08BFAF]" /> Completed
        </span>
      </div>

      <div className="relative" onMouseLeave={() => setHovered(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full overflow-visible" role="img" aria-label="Appointment trends line chart">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0875F9" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0875F9" stopOpacity="0.01" />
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
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="text-[11px]"
                  style={{ fill: "var(--muted-foreground)" }}
                >
                  {Math.round(maxValue * ratio)}
                </text>
              </g>
            );
          })}

          {data.length > 0 ? <path d={areaPath} fill={`url(#${gradientId})`} /> : null}
          {data.length > 0 ? (
            <>
              <polyline
                points={totalPoints}
                fill="none"
                stroke="#0875F9"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={completedPoints}
                fill="none"
                stroke="#08BFAF"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="5 4"
              />
            </>
          ) : null}

          {data.map((item, index) => {
            const x = pointX(index);
            const active = hovered === index;
            return (
              <g key={item.fullLabel}>
                <rect
                  x={x - plotW / Math.max(data.length * 2, 1)}
                  y={padTop}
                  width={plotW / Math.max(data.length, 1)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHovered(index)}
                />
                {active ? (
                  <line
                    x1={x}
                    x2={x}
                    y1={padTop}
                    y2={baseline}
                    stroke="#0875F9"
                    strokeOpacity={0.35}
                    strokeDasharray="3 3"
                  />
                ) : null}
                <circle cx={x} cy={pointY(item.total)} r={active ? 5.5 : 4} fill="#0875F9" stroke="var(--card)" strokeWidth={2} />
                <circle cx={x} cy={pointY(item.completed)} r={active ? 5 : 3.5} fill="#08BFAF" stroke="var(--card)" strokeWidth={2} />
                <text
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  className="text-[11px] font-medium"
                  style={{ fill: active ? "#0875F9" : "var(--muted-foreground)" }}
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
              left: `${Math.min(86, Math.max(14, (pointX(hovered) / width) * 100))}%`,
            }}
          >
            <p className="font-semibold text-foreground">{data[hovered].fullLabel}</p>
            <p className="mt-1.5 flex items-center gap-2 text-muted-foreground">
              <span className="size-2 rounded-full bg-[#0875F9]" /> Bookings:
              <span className="font-bold text-foreground">{data[hovered].total}</span>
            </p>
            <p className="mt-1 flex items-center gap-2 text-muted-foreground">
              <span className="size-2 rounded-full bg-[#08BFAF]" /> Completed:
              <span className="font-bold text-foreground">{data[hovered].completed}</span>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
