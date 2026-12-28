"use client";

import { useState } from "react";
import { ExternalLink, MapPin, Minus, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const locations = [
  {
    id: "dhaka",
    name: "CareSync Central Clinic",
    city: "Dhaka",
    address: "Mirpur DOHS, Dhaka 1216",
    x: 52,
    y: 44,
    lat: 23.8103,
    lng: 90.4125,
  },
  {
    id: "chattogram",
    name: "Harbour Medical Center",
    city: "Chattogram",
    address: "Agrabad C/A, Chattogram 4102",
    x: 74,
    y: 66,
    lat: 22.3569,
    lng: 91.7832,
  },
  {
    id: "sylhet",
    name: "Valley Care Partners",
    city: "Sylhet",
    address: "Zindabazar, Sylhet 3100",
    x: 69,
    y: 27,
    lat: 24.8949,
    lng: 91.8687,
  },
  {
    id: "rajshahi",
    name: "Rajshahi Health Hub",
    city: "Rajshahi",
    address: "Shaheb Bazar, Rajshahi 6000",
    x: 24,
    y: 42,
    lat: 24.3745,
    lng: 88.6042,
  },
] as const;

export function InteractiveMap() {
  const [selectedId, setSelectedId] = useState<string>(locations[0].id);
  const [zoom, setZoom] = useState(1);
  const selected = locations.find((item) => item.id === selectedId) ?? locations[0];

  const adjustZoom = (delta: number) => {
    setZoom((prev) => Math.min(1.5, Math.max(0.85, Number((prev + delta).toFixed(2)))));
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-sm dark:shadow-black/10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Interactive location map
          </p>
          <h2 className="mt-1 text-xl font-semibold text-ink">Find a CareSync partner center</h2>
        </div>
        <Badge className="rounded-full border border-line-brand bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft">
          {locations.length} locations
        </Badge>
      </div>

      <div className="relative h-80 overflow-hidden bg-[#e7f1f8] dark:bg-[#0d1d33] sm:h-96">
        <div
          className="absolute inset-0 transition-transform duration-300"
          style={{ transform: `scale(${zoom})` }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="size-full"
            aria-hidden="true"
          >
            <defs>
              <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.25"
                  className="text-blue-500/15 dark:text-blue-300/10"
                />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#map-grid)" />
            <path
              d="M 0 62 Q 18 52 30 58 T 58 64 T 84 58 T 100 62"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              className="text-sky-400/35 dark:text-sky-300/20"
            />
            <path
              d="M 22 0 Q 30 30 24 42 T 32 78 T 28 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-sky-400/35 dark:text-sky-300/20"
            />
            <path
              d="M 68 0 Q 60 22 69 35 T 74 68 T 80 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="text-sky-400/30 dark:text-sky-300/20"
            />
            <path
              d="M 0 25 Q 35 32 52 28 T 100 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="text-teal-400/30 dark:text-teal-300/20"
            />
            <circle cx="24" cy="42" r="10" className="fill-brand/10" />
            <circle cx="52" cy="44" r="12" className="fill-brand/12" />
            <circle cx="74" cy="66" r="10" className="fill-brand-teal/12" />
          </svg>

          {locations.map((location) => {
            const active = location.id === selected.id;
            return (
              <button
                key={location.id}
                type="button"
                onClick={() => setSelectedId(location.id)}
                aria-label={`Show ${location.name} in ${location.city}`}
                aria-pressed={active}
                style={{ left: `${location.x}%`, top: `${location.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span
                  className={`flex items-center justify-center rounded-full border-2 border-white shadow-lg transition-all ${
                    active
                      ? "size-11 bg-brand text-white ring-4 ring-brand/25"
                      : "size-8 bg-brand-teal text-white"
                  }`}
                >
                  <MapPin className={active ? "size-5" : "size-4"} />
                </span>
                <span
                  className={`mt-1.5 block rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
                    active ? "bg-ink text-white" : "bg-card text-ink"
                  }`}
                >
                  {location.city}
                </span>
              </button>
            );
          })}
        </div>

        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-2 rounded-xl border border-line bg-card/95 p-1.5 shadow-md backdrop-blur">
          <button
            type="button"
            onClick={() => adjustZoom(0.15)}
            aria-label="Zoom in"
            className="flex size-9 items-center justify-center rounded-lg text-ink transition hover:bg-brand-soft hover:text-brand"
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(-0.15)}
            aria-label="Zoom out"
            className="flex size-9 items-center justify-center rounded-lg text-ink transition hover:bg-brand-soft hover:text-brand"
          >
            <Minus className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">{selected.city}</p>
          <p className="mt-1 text-base font-semibold text-ink">{selected.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{selected.address}</p>
        </div>
        <Button
          nativeButton={false}
          render={
            <a
              href={`https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lng}#map=14/${selected.lat}/${selected.lng}`}
              target="_blank"
              rel="noreferrer"
            />
          }
          variant="outline"
          className="h-10 rounded-xl border-line-brand bg-card px-4 text-sm font-semibold text-brand hover:bg-brand-soft"
        >
          Directions
          <ExternalLink className="ml-2 size-4" />
        </Button>
      </div>
    </div>
  );
}
