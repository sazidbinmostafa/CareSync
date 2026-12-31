"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Loader2, MessageSquare, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api-fetch";
import { useSession } from "@/lib/auth-client";
import {
  reviewService,
  type DoctorRatingSummary,
  type DoctorReviewItem,
} from "@/lib/review-service";

export function SaveDoctorButton({ doctorId }: { doctorId: string }) {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session?.user || role !== "patient") return;
    let active = true;
    apiFetch<{ data?: Array<{ id?: string; doctorId?: string }> }>(
      "/users/me/saved-doctors",
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setSaved(
          list.some(
            (item) => String(item.doctorId ?? item.id ?? "") === String(doctorId),
          ),
        );
      })
      .catch(() => {
        // Ignore if not loaded.
      });
    return () => {
      active = false;
    };
  }, [doctorId, role, session?.user]);

  if (role && role !== "patient") return null;

  const toggleSave = async () => {
    if (!session?.user) {
      toast.info("Please sign in as a patient to save specialists.");
      return;
    }
    setBusy(true);
    try {
      if (saved) {
        await apiFetch(`/users/me/saved-doctors/${encodeURIComponent(doctorId)}`, {
          method: "DELETE",
          auth: true,
        });
        setSaved(false);
        toast.success("Removed from saved specialists.");
      } else {
        await apiFetch(`/users/me/saved-doctors/${encodeURIComponent(doctorId)}`, {
          method: "PUT",
          auth: true,
        });
        setSaved(true);
        toast.success("Doctor saved to your account.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update saved list.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={busy}
      onClick={() => void toggleSave()}
      className="h-11 w-full rounded-xl border-line-brand text-brand hover:bg-brand-soft"
    >
      {busy ? (
        <Loader2 className="mr-2 size-4 animate-spin" />
      ) : saved ? (
        <BookmarkCheck className="mr-2 size-4" />
      ) : (
        <Bookmark className="mr-2 size-4" />
      )}
      {saved ? "Saved Specialist" : "Save Specialist"}
    </Button>
  );
}

export function DoctorReviewsPanel({ doctorId }: { doctorId: string }) {
  const [reviews, setReviews] = useState<DoctorReviewItem[]>([]);
  const [summary, setSummary] = useState<DoctorRatingSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    reviewService
      .listForDoctor(doctorId, { page: 1, limit: 10 })
      .then((res) => {
        if (!active) return;
        setReviews(res.reviews);
        setSummary(res.ratingSummary ?? null);
      })
      .catch(() => {
        if (!active) return;
        setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [doctorId]);

  return (
    <Card className="rounded-3xl border-line bg-card py-0 shadow-sm">
      <CardContent className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink">Patient reviews</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Verified feedback from completed consultations.
            </p>
          </div>
          {summary && summary.total > 0 ? (
            <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 px-3.5 py-2">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-bold text-ink">
                {summary.average.toFixed(1)}
              </span>
              <span className="text-xs text-muted-foreground">
                ({summary.total} {summary.total === 1 ? "review" : "reviews"})
              </span>
            </div>
          ) : null}
        </div>

        {loading ? (
          <div className="mt-5 space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-line-brand bg-surface p-6 text-center">
            <MessageSquare className="mx-auto size-7 text-muted-foreground/60" />
            <p className="mt-2 text-sm font-medium text-ink">No reviews yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Patients can submit a review after completing an appointment.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-line">
            {reviews.map((review) => (
              <div key={review.id} className="py-4 first:pt-1 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                      {(review.patient?.name || "P").slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {review.patient?.name || "Verified Patient"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString("en-US", {
                              dateStyle: "medium",
                            })
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-3.5 ${
                          i < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {review.comment ? (
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {review.comment}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
