"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  CalendarClock,
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  Stethoscope,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Doctor } from "@/lib/care-data";

function matchesPrice(doctor: Doctor, range: string) {
  switch (range) {
    case "under-1000":
      return doctor.fee < 1000;
    case "1000-1300":
      return doctor.fee >= 1000 && doctor.fee <= 1300;
    case "above-1300":
      return doctor.fee > 1300;
    default:
      return true;
  }
}

export function DoctorsCatalog({ doctors }: { doctors: Doctor[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const departments = useMemo(
    () => ["All Departments", ...Array.from(new Set(doctors.map((d) => d.department)))],
    [doctors],
  );
  const cities = useMemo(
    () => ["All Cities", ...Array.from(new Set(doctors.map((d) => d.city)))],
    [doctors],
  );

  const [query, setQuery] = useState(searchParams.get("q") ?? searchParams.get("specialty") ?? "");
  const [cityQuery, setCityQuery] = useState(searchParams.get("city") ?? "");
  const [department, setDepartment] = useState(searchParams.get("department") ?? "All Departments");
  const [city, setCity] = useState(searchParams.get("city") ?? "All Cities");
  const [priceRange, setPriceRange] = useState(searchParams.get("price") ?? "all");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "recommended");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cq = cityQuery.trim().toLowerCase();
    const list = doctors.filter((doctor) => {
      const haystack = `${doctor.name} ${doctor.specialty} ${doctor.department} ${doctor.city} ${doctor.tags.join(" ")}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      const matchesDepartment = department === "All Departments" || doctor.department === department;
      const matchesCity = (city === "All Cities" || doctor.city === city) && (!cq || doctor.city.toLowerCase().includes(cq));
      const matchesPriceRange = matchesPrice(doctor, priceRange);
      return matchesQuery && matchesDepartment && matchesCity && matchesPriceRange;
    });

    list.sort((a, b) => {
      switch (sort) {
        case "fee-low":
          return a.fee - b.fee;
        case "fee-high":
          return b.fee - a.fee;
        case "rating":
          return b.rating - a.rating || b.reviews - a.reviews;
        case "experience":
          return b.experienceYears - a.experienceYears;
        default:
          return b.rating - a.rating || a.fee - b.fee;
      }
    });

    return list;
  }, [doctors, query, cityQuery, department, city, priceRange, sort]);

  const activeFilters = [
    department !== "All Departments" ? { key: "department", label: department } : null,
    city !== "All Cities" ? { key: "city", label: city } : null,
    priceRange !== "all"
      ? {
          key: "price",
          label:
            priceRange === "under-1000"
              ? "Under ৳1000"
              : priceRange === "1000-1300"
                ? "৳1000–৳1300"
                : "Above ৳1300",
        }
      : null,
    query.trim() ? { key: "q", label: `“${query.trim()}”` } : null,
  ].filter(Boolean) as { key: string; label: string }[];

  const syncParam = (key: string, value: string, defaultValue = "") => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("doctor");
    if (!value || value === defaultValue) params.delete(key);
    else params.set(key, value);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearFilters = () => {
    setQuery("");
    setCityQuery("");
    setDepartment("All Departments");
    setCity("All Cities");
    setPriceRange("all");
    setSort("recommended");
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="space-y-8">
      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <SlidersHorizontal className="size-4 text-brand" />
            Search & filter specialists
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_0.8fr]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  syncParam("q", e.target.value);
                }}
                placeholder="Search doctor, specialty..."
                className="h-11 rounded-xl border-line bg-background/60 pl-10"
                aria-label="Search doctors"
              />
            </label>

            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                syncParam("department", e.target.value, "All Departments");
              }}
              className="h-11 rounded-xl border border-line bg-background/60 px-3 text-sm text-foreground outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
              aria-label="Filter by department"
            >
              {departments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={cityQuery}
                onChange={(e) => {
                  setCityQuery(e.target.value);
                  setCity("All Cities");
                  syncParam("city", e.target.value);
                }}
                placeholder="City"
                list="city-options"
                className="h-11 rounded-xl border-line bg-background/60 pl-10"
                aria-label="Filter by city"
              />
              <datalist id="city-options">
                {cities.filter((c) => c !== "All Cities").map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <select
              value={priceRange}
              onChange={(e) => {
                setPriceRange(e.target.value);
                syncParam("price", e.target.value, "all");
              }}
              className="h-11 rounded-xl border border-line bg-background/60 px-3 text-sm text-foreground outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
              aria-label="Filter by price"
            >
              <option value="all">Any price</option>
              <option value="under-1000">Under ৳1000</option>
              <option value="1000-1300">৳1000 – ৳1300</option>
              <option value="above-1300">Above ৳1300</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                syncParam("sort", e.target.value, "recommended");
              }}
              className="h-11 rounded-xl border border-line bg-background/60 px-3 text-sm text-foreground outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
              aria-label="Sort doctors"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Top rated</option>
              <option value="fee-low">Fee: low to high</option>
              <option value="fee-high">Fee: high to low</option>
              <option value="experience">Most experienced</option>
            </select>
          </div>

          {activeFilters.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
              {activeFilters.map((filter) => (
                <span
                  key={filter.key}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand"
                >
                  {filter.label}
                </span>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground transition hover:text-brand"
              >
                <X className="size-3.5" />
                Clear all
              </button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-ink">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "specialist" : "specialists"}
        </p>
        <p className="hidden text-xs text-muted-foreground sm:block">
          Profiles are demo data now — ready to connect to the backend API.
        </p>
      </div>

      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-line-brand bg-surface py-0">
          <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Stethoscope className="size-6" />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-ink">No specialists match your filters</h3>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              Try a different specialty, city, or price range to see more available doctors.
            </p>
            <Button onClick={clearFilters} variant="outline" className="mt-6 rounded-xl border-line-brand">
              Clear filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((doctor) => (
            <Card
              key={doctor.id}
              className="group h-full overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm transition-all hover:-translate-y-1 hover:border-line-brand hover:shadow-xl hover:shadow-brand/5 dark:shadow-black/10"
            >
              <CardContent className="p-0">
                <div className="flex items-start gap-4 border-b border-line bg-surface/70 p-5">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-line-brand/60 bg-linear-to-br from-brand-soft to-teal-soft">
                    <Image src={doctor.image} alt={doctor.name} fill sizes="80px" className="object-cover object-top" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="truncate text-lg font-semibold text-ink">{doctor.name}</h2>
                        <p className="mt-1 text-sm font-medium text-brand">{doctor.specialty}</p>
                      </div>
                      {doctor.verified ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal-ink">
                          <BadgeCheck className="size-3.5" />
                          Verified
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-semibold text-foreground">{doctor.rating}</span> ({doctor.reviews} reviews)
                      </span>
                      <span>{doctor.experienceYears}+ years exp.</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-5">
                  <p className="text-sm leading-7 text-muted-foreground">{doctor.bio}</p>

                  <div className="flex flex-wrap gap-2">
                    {doctor.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-ink-body">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-4 text-brand" />
                      {doctor.city}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-4 text-brand-teal" />
                      {doctor.nextAvailable}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Consultation fee</p>
                      <p className="text-lg font-bold text-ink">৳{doctor.fee.toLocaleString()}</p>
                    </div>
                    <Button
                      nativeButton={false}
                      render={<Link href={`/doctors/${doctor.id}/book`} />}
                      className="h-10 rounded-xl bg-brand px-5 text-white hover:bg-brand-hover"
                    >
                      <CalendarClock className="mr-2 size-4" />
                      Book Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
