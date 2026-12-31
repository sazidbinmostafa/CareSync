"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Stethoscope,
  X,
} from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Doctor } from "@/lib/care-data";
import { departmentService } from "@/lib/department-service";
import { listDoctors, type PaginationMeta } from "@/lib/doctors-service";

const DEFAULT_LIMIT = 12;

export function DoctorsCatalog({
  initialDoctors,
  initialPagination,
}: {
  initialDoctors: Doctor[];
  initialPagination: PaginationMeta | null;
}) {
  const searchParams = useSearchParams();
  const initialQuery =
    searchParams.get("q") ||
    searchParams.get("search") ||
    searchParams.get("specialty") ||
    "";
  const initialDepartment = searchParams.get("department") || "All Departments";
  const initialCity = searchParams.get("city") || searchParams.get("location") || "";
  const initialMinFee = searchParams.get("minFee") || "";
  const initialMaxFee = searchParams.get("maxFee") || "";
  const initialSort = searchParams.get("sort") || "recommended";

  const [query, setQuery] = useState(initialQuery);
  const [department, setDepartment] = useState(initialDepartment);
  const [city, setCity] = useState(initialCity);
  const [minFee, setMinFee] = useState(initialMinFee);
  const [maxFee, setMaxFee] = useState(initialMaxFee);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [departmentOptions, setDepartmentOptions] = useState<string[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [pagination, setPagination] = useState<PaginationMeta | null>(initialPagination);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const urlKey = searchParams.toString();
  const [syncedUrlKey, setSyncedUrlKey] = useState(urlKey);
  if (urlKey !== syncedUrlKey) {
    setSyncedUrlKey(urlKey);
    setDepartment(searchParams.get("department") || "All Departments");
    setQuery(
      searchParams.get("q") ||
        searchParams.get("search") ||
        searchParams.get("specialty") ||
        "",
    );
    setCity(searchParams.get("city") || searchParams.get("location") || "");
    setPage(1);
  }

  // Load real active departments for the filter dropdown.
  useEffect(() => {
    let active = true;
    departmentService
      .listPublic({ limit: 100, page: 1 })
      .then((res) => {
        if (!active) return;
        const names = res.departments
          .filter((d) => d.isActive !== false && d.name)
          .map((d) => d.name);
        setDepartmentOptions(Array.from(new Set(names)));
      })
      .catch(() => {
        // Fallback to department names present on visible doctors if department list fails.
      });
    return () => {
      active = false;
    };
  }, []);

  const departments = Array.from(
    new Set([
      "All Departments",
      ...departmentOptions,
      ...doctors.map((d) => d.department).filter(Boolean),
      ...(department !== "All Departments" ? [department] : []),
    ]),
  );

  useEffect(() => {
    const handle = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await listDoctors({
          search: query.trim() || undefined,
          department: department === "All Departments" ? undefined : department,
          location: city.trim() || undefined,
          minFee: minFee ? Number(minFee) : undefined,
          maxFee: maxFee ? Number(maxFee) : undefined,
          sort,
          page,
          limit: DEFAULT_LIMIT,
        });
        setDoctors(result.doctors);
        setPagination(result.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load specialists.");
        setDoctors([]);
        setPagination(null);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => window.clearTimeout(handle);
  }, [query, department, city, minFee, maxFee, sort, page, reloadKey]);

  const activeFilters = [
    department !== "All Departments"
      ? { key: "department", label: department, clear: () => setDepartment("All Departments") }
      : null,
    city.trim() ? { key: "city", label: city.trim(), clear: () => setCity("") } : null,
    minFee ? { key: "minFee", label: `Min ৳${minFee}`, clear: () => setMinFee("") } : null,
    maxFee ? { key: "maxFee", label: `Max ৳${maxFee}`, clear: () => setMaxFee("") } : null,
    query.trim() ? { key: "q", label: `"${query.trim()}"`, clear: () => setQuery("") } : null,
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearFilters = () => {
    setQuery("");
    setCity("");
    setDepartment("All Departments");
    setMinFee("");
    setMaxFee("");
    setSort("recommended");
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <SlidersHorizontal className="size-4 text-brand" />
            Search &amp; filter specialists
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.6fr_0.6fr_0.8fr]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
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
                setPage(1);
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

            <Input
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              placeholder="City / location"
              className="h-11 rounded-xl border-line bg-background/60"
              aria-label="Filter by city"
            />

            <Input
              value={minFee}
              onChange={(e) => {
                setMinFee(e.target.value.replace(/[^\d]/g, ""));
                setPage(1);
              }}
              placeholder="Min fee"
              inputMode="numeric"
              className="h-11 rounded-xl border-line bg-background/60"
              aria-label="Minimum consultation fee"
            />
            <Input
              value={maxFee}
              onChange={(e) => {
                setMaxFee(e.target.value.replace(/[^\d]/g, ""));
                setPage(1);
              }}
              placeholder="Max fee"
              inputMode="numeric"
              className="h-11 rounded-xl border-line bg-background/60"
              aria-label="Maximum consultation fee"
            />

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-line bg-background/60 px-3 text-sm text-foreground outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
              aria-label="Sort doctors"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Top rated</option>
              <option value="fee-low">Fee: low to high</option>
              <option value="fee-high">Fee: high to low</option>
              <option value="experience">Most experienced</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          {activeFilters.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => {
                    filter.clear();
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand"
                >
                  {filter.label}
                  <X className="size-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground transition hover:text-brand"
              >
                Clear all
              </button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-ink">{doctors.length}</span>{" "}
          {doctors.length === 1 ? "specialist" : "specialists"}
          {pagination ? <span> of {pagination.total}</span> : null}
        </p>
        {loading ? <p className="text-xs text-muted-foreground">Updating results...</p> : null}
      </div>

      {error ? (
        <Card className="rounded-2xl border-destructive/30 bg-destructive/5 py-0">
          <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <AlertCircle className="size-8 text-destructive" />
            <h3 className="mt-4 text-lg font-semibold text-ink">Could not load specialists</h3>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">{error}</p>
            <Button
              onClick={() => setReloadKey((v) => v + 1)}
              className="mt-5 rounded-xl bg-brand text-white hover:bg-brand-hover"
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!error && doctors.length === 0 && !loading ? (
        <Card className="rounded-2xl border-dashed border-line-brand bg-surface py-0">
          <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Stethoscope className="size-6" />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-ink">No specialists match your filters</h3>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              Try a different specialty, city, or consultation fee range. New verified doctors will
              appear here automatically once approved.
            </p>
            <Button onClick={clearFilters} variant="outline" className="mt-6 rounded-xl border-line-brand">
              Clear filters
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!error && doctors.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </motion.div>
      ) : null}

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasPrevPage || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="mr-1 size-4" /> Previous
          </Button>
          <p className="text-sm text-muted-foreground">
            Page <span className="font-semibold text-ink">{pagination.page}</span> of{" "}
            {pagination.totalPages}
          </p>
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
