"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Ban, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminService, type AdminDoctor } from "@/lib/admin-service";

function badgeClass(status: string, isActive: boolean) {
  if (!isActive || status === "suspended")
    return "border-slate-500/25 bg-slate-500/10 text-slate-700 dark:text-slate-300";
  if (status === "approved")
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (status === "pending")
    return "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  return "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300";
}

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    let active = true;
    const t = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      adminService
        .listDoctors({
          status: filter === "all" ? undefined : filter,
          limit: 50,
        })
        .then((res) => {
          if (active) setDoctors(res.doctors);
        })
        .catch((e) => {
          if (active) setError(e instanceof Error ? e.message : "Failed to load doctors.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [filter]);

  const act = async (
    id: string,
    action: "verify" | "reject" | "suspend" | "reactivate",
    reason?: string,
  ) => {
    setBusyId(id);
    try {
      let updated: AdminDoctor;
      if (action === "verify") updated = await adminService.verifyDoctor(id);
      else if (action === "reject") updated = await adminService.rejectDoctor(id, reason ?? "");
      else if (action === "suspend") updated = await adminService.suspendDoctor(id);
      else updated = await adminService.reactivateDoctor(id);

      setDoctors((prev) => prev.map((d) => (d.id === id ? updated : d)));
      setRejectingId(null);
      setRejectReason("");
      toast.success(`Doctor ${action === "verify" ? "approved" : action + "d"} successfully.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : `Unable to ${action} doctor.`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Doctor Verification</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review credentials and approve, reject, suspend, or reactivate doctor profiles.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "approved", "rejected", "suspended"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                filter === item
                  ? "bg-brand text-white"
                  : "border border-line bg-card text-muted-foreground hover:bg-surface"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-line-brand bg-surface py-0">
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            No doctor profiles match this filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-ink">{doctor.fullName}</h2>
                      <Badge
                        variant="outline"
                        className={`capitalize ${badgeClass(doctor.status, doctor.isActive)}`}
                      >
                        {!doctor.isActive ? "suspended" : doctor.verificationStatus}
                      </Badge>
                    </div>
                    <p className="text-sm text-brand">
                      {doctor.specialization} • {doctor.department}
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                      <span>Reg #: {doctor.registrationNumber || "—"}</span>
                      <span>Experience: {doctor.experienceYears} yrs</span>
                      <span>Fee: BDT {Number(doctor.consultationFee || 0).toLocaleString()}</span>
                      <span>Location: {doctor.city || doctor.location || "—"}</span>
                    </div>
                    {doctor.qualifications?.length ? (
                      <p className="text-xs text-muted-foreground">
                        Qualifications: {doctor.qualifications.join(", ")}
                      </p>
                    ) : null}
                    {doctor.rejectionReason ? (
                      <p className="text-xs text-rose-600 dark:text-rose-300">
                        Rejection reason: {doctor.rejectionReason}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {doctor.verificationStatus !== "approved" || !doctor.isActive ? (
                      <Button
                        size="sm"
                        disabled={busyId === doctor.id}
                        onClick={() => void act(doctor.id, "verify")}
                        className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="mr-1.5 size-4" /> Approve
                      </Button>
                    ) : null}
                    {doctor.verificationStatus === "pending" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === doctor.id}
                        onClick={() => {
                          setRejectingId(rejectingId === doctor.id ? null : doctor.id);
                          setRejectReason("");
                        }}
                        className="rounded-xl border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                      >
                        <XCircle className="mr-1.5 size-4" /> Reject
                      </Button>
                    ) : null}
                    {doctor.isActive && doctor.verificationStatus === "approved" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === doctor.id}
                        onClick={() => void act(doctor.id, "suspend")}
                        className="rounded-xl border-amber-500/30 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
                      >
                        <Ban className="mr-1.5 size-4" /> Suspend
                      </Button>
                    ) : null}
                    {!doctor.isActive ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === doctor.id}
                        onClick={() => void act(doctor.id, "reactivate")}
                        className="rounded-xl border-line-brand text-brand hover:bg-brand-soft"
                      >
                        <RotateCcw className="mr-1.5 size-4" /> Reactivate
                      </Button>
                    ) : null}
                    {doctor.verificationStatus === "approved" && doctor.isActive ? (
                      <Badge className="bg-brand-soft text-brand hover:bg-brand-soft">
                        <BadgeCheck className="mr-1 size-3.5" /> Live
                      </Badge>
                    ) : null}
                  </div>
                </div>

                {rejectingId === doctor.id ? (
                  <div className="mt-4 flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 sm:flex-row">
                    <Input
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Reason for rejecting this profile (optional)..."
                      className="h-10 flex-1 rounded-xl border-line bg-card"
                    />
                    <Button
                      size="sm"
                      disabled={busyId === doctor.id}
                      onClick={() => void act(doctor.id, "reject", rejectReason.trim())}
                      className="h-10 rounded-xl bg-rose-600 px-5 text-white hover:bg-rose-700"
                    >
                      Confirm Reject
                    </Button>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
