"use client";

import { useMemo, useState } from "react";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ScheduleSlot, SlotInput, SlotStatus } from "@/types/dashboard";
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { validateSlotInput } from "@/features/dashboards/services/dashboard-service";
import { SlotStatusBadge } from "@/features/dashboards/components/status-badge";
import { DashboardPageHeader } from "@/features/dashboards/components/page-header";
import { AppointmentDetailsSheet } from "@/features/dashboards/components/appointment-details-sheet";
import {
  addDaysToKey,
  formatCurrency,
  formatDateLabel,
  formatDayNumber,
  formatTimeRange,
  isValidDateKey,
  isValidTimeValue,
  timeToMinutes,
} from "@/features/dashboards/utils/date-time";

type FormState =
  | { mode: "add" }
  | { mode: "edit"; slotId: string }
  | null;

export function ScheduleView() {
  const { todayKey, slots, appointments, addSlot, updateSlot, removeSlot, blockSlot, unblockSlot } = useDoctorDashboard();

  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [slotFilter, setSlotFilter] = useState<SlotStatus | "all">("all");
  const [form, setForm] = useState<FormState>(null);
  const [draft, setDraft] = useState<SlotInput>({
    date: todayKey,
    startTime: "13:00",
    endTime: "13:30",
    kind: "available",
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const selectedDate = dateOverride ?? todayKey;
  const stripStart = addDaysToKey(todayKey, weekOffset * 7);

  const dateSlots = useMemo(
    () =>
      slots
        .filter((slot) => slot.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [slots, selectedDate],
  );

  const counts = {
    available: dateSlots.filter((s) => s.status === "available").length,
    booked: dateSlots.filter((s) => s.status === "booked").length,
    blocked: dateSlots.filter((s) => s.status === "blocked").length,
  };

  const visibleSlots = dateSlots.filter((s) => slotFilter === "all" || s.status === slotFilter);

  const liveError = useMemo(() => {
    if (!form) return null;
    if (!isValidDateKey(draft.date) || !isValidTimeValue(draft.startTime) || !isValidTimeValue(draft.endTime)) {
      return null;
    }
    const check = validateSlotInput(
      draft,
      slots,
      appointments,
      form.mode === "edit" ? form.slotId : undefined,
    );
    return check.valid ? null : check.error;
  }, [draft, form, slots, appointments]);

  const openAddForm = () => {
    setDraft({
      date: selectedDate,
      startTime: "13:00",
      endTime: "13:30",
      kind: "available",
    });
    setForm({ mode: "add" });
    setConfirmDeleteId(null);
  };

  const openEditForm = (slot: ScheduleSlot) => {
    setDraft({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      consultationFee: slot.consultationFee,
      consultationMode: slot.consultationMode,
      kind: "available",
    });
    setForm({ mode: "edit", slotId: slot.id });
    setConfirmDeleteId(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;

    const result =
      form.mode === "add" ? await addSlot(draft) : await updateSlot(form.slotId, draft);
    if (result.ok) {
      setDateOverride(draft.date);
      setWeekOffset(0);
      setForm(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Schedule"
        title="Schedule Management"
        description="Manage your daily availability, review booked time slots, and block breaks on specific dates."
        actions={
          <Button
            type="button"
            onClick={form?.mode === "add" ? () => setForm(null) : openAddForm}
            className="h-10 rounded-xl bg-[#0875F9] px-5 text-sm font-semibold text-white hover:bg-[#0666dd]"
          >
            {form?.mode === "add" ? <X className="mr-2 size-4" /> : <Plus className="mr-2 size-4" />}
            {form?.mode === "add" ? "Close form" : "Add Availability"}
          </Button>
        }
      />

      {/* Date picker & calendar strip */}
      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Input
                type="date"
                aria-label="Select schedule date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setDateOverride(e.target.value);
                    setConfirmDeleteId(null);
                  }
                }}
                className="h-10 w-40 rounded-xl border-line bg-background text-sm font-medium"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDateOverride(todayKey);
                  setWeekOffset(0);
                }}
                className="h-10 rounded-xl border-line-brand bg-card px-4 text-xs font-semibold text-brand hover:bg-brand-soft"
              >
                Today
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => setWeekOffset((prev) => prev - 1)}
                className="flex size-10 items-center justify-center rounded-xl border border-line text-muted-foreground transition hover:bg-accent-soft hover:text-foreground"
              >
                <ChevronLeft className="size-4.5" />
              </button>
              <button
                type="button"
                aria-label="Next week"
                onClick={() => setWeekOffset((prev) => prev + 1)}
                className="flex size-10 items-center justify-center rounded-xl border border-line text-muted-foreground transition hover:bg-accent-soft hover:text-foreground"
              >
                <ChevronRight className="size-4.5" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
            {Array.from({ length: 7 }, (_, i) => {
              const key = addDaysToKey(stripStart, i);
              const active = key === selectedDate;
              const daySlots = slots.filter((s) => s.date === key);
              const openCount = daySlots.filter((s) => s.status === "available").length;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setDateOverride(key);
                    setConfirmDeleteId(null);
                  }}
                  className={cn(
                    "flex flex-col items-center rounded-2xl border px-3 py-3.5 transition",
                    active
                      ? "border-[#0875F9] bg-[#0875F9] text-white shadow-md shadow-blue-500/20"
                      : "border-line bg-surface/50 text-foreground hover:border-line-brand hover:bg-brand-soft/40",
                  )}
                >
                  <span className={cn("text-xs font-medium", active ? "text-blue-100" : "text-muted-foreground")}>
                    {new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
                      new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10))),
                    )}
                  </span>
                  <span className="mt-1 text-xl font-bold">{formatDayNumber(key)}</span>
                  <span
                    className={cn(
                      "mt-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-teal-soft text-teal-ink",
                    )}
                  >
                    {openCount} open
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface/40 px-5 py-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Selected date</p>
              <p className="mt-0.5 text-base font-bold text-[#09265C] dark:text-foreground">
                {formatDateLabel(selectedDate, "long")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-teal-700 dark:text-teal-300">
                <span className="size-2 rounded-full bg-[#08BFAF]" /> {counts.available} Available
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0875F9] dark:text-blue-300">
                <span className="size-2 rounded-full bg-[#0875F9]" /> {counts.booked} Booked
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full bg-slate-400" /> {counts.blocked} Blocked
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add / Edit form */}
      {form ? (
        <Card className="rounded-2xl border-line-brand bg-card py-0 shadow-md shadow-brand/5">
          <CardHeader className="flex flex-row items-center justify-between p-6 pb-2">
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              {form.mode === "add" ? "Add time slot" : "Edit available slot"}
            </CardTitle>
            <button
              type="button"
              onClick={() => setForm(null)}
              aria-label="Close slot form"
              className="rounded-lg p-1 text-muted-foreground hover:bg-accent-soft hover:text-foreground"
            >
              <X className="size-4.5" />
            </button>
          </CardHeader>
          <CardContent className="p-6 pt-4">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="slot-date" className="text-xs font-semibold text-foreground">
                    Date
                  </Label>
                  <Input
                    id="slot-date"
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                    className="h-11 rounded-xl border-line bg-background text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slot-start" className="text-xs font-semibold text-foreground">
                    Start time
                  </Label>
                  <Input
                    id="slot-start"
                    type="time"
                    value={draft.startTime}
                    onChange={(e) => setDraft((prev) => ({ ...prev, startTime: e.target.value }))}
                    className="h-11 rounded-xl border-line bg-background text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slot-end" className="text-xs font-semibold text-foreground">
                    End time
                  </Label>
                  <Input
                    id="slot-end"
                    type="time"
                    value={draft.endTime}
                    onChange={(e) => setDraft((prev) => ({ ...prev, endTime: e.target.value }))}
                    className="h-11 rounded-xl border-line bg-background text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slot-fee" className="text-xs font-semibold text-foreground">
                    Fee (BDT, optional)
                  </Label>
                  <Input
                    id="slot-fee"
                    type="number"
                    min={0}
                    step={50}
                    placeholder="Doctor default"
                    value={draft.consultationFee ?? ""}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        consultationFee: e.target.value === "" ? undefined : Number(e.target.value),
                      }))
                    }
                    className="h-11 rounded-xl border-line bg-background text-sm"
                  />
                </div>
                {form.mode === "add" ? (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-foreground">Slot type</Label>
                    <div className="flex h-11 rounded-xl border border-line bg-surface p-1">
                      {(["available", "blocked"] as const).map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => setDraft((prev) => ({ ...prev, kind }))}
                          className={cn(
                            "flex-1 rounded-lg text-xs font-semibold capitalize transition",
                            draft.kind === kind
                              ? kind === "available"
                                ? "bg-[#08BFAF] text-white"
                                : "bg-slate-600 text-white"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {kind}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {liveError ? (
                <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                  {liveError}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Minimum slot length is 15 minutes. Overlapping existing or booked slots are automatically blocked.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setForm(null)}
                  className="h-10 rounded-xl px-4 text-sm font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!!liveError}
                  className="h-10 rounded-xl bg-[#0875F9] px-5 text-sm font-semibold text-white hover:bg-[#0666dd]"
                >
                  {form.mode === "add" ? "Add Slot" : "Save Slot Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Slots */}
      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
        <CardHeader className="flex flex-col gap-4 p-6 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="size-5 text-brand" />
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              Time Slots ({visibleSlots.length})
            </CardTitle>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                "all",
                "available",
                "booked",
                "blocked",
                ...(dateSlots.some((s) => s.status === "held") ? (["held"] as const) : []),
              ] as const
            ).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setSlotFilter(filter)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition",
                  slotFilter === filter
                    ? "bg-brand-soft text-brand"
                    : "text-muted-foreground hover:bg-accent-soft hover:text-foreground",
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-6 pt-2">
          {visibleSlots.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line py-12 text-center">
              <p className="text-sm font-medium text-foreground">No {slotFilter === "all" ? "" : slotFilter} slots on this date</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Choose another date or add a new availability slot above.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleSlots.map((slot) => {
                const linkedAppointment = slot.appointmentId
                  ? appointments.find((a) => a.id === slot.appointmentId)
                  : undefined;
                const duration = timeToMinutes(slot.endTime) - timeToMinutes(slot.startTime);
                const isConfirming = confirmDeleteId === slot.id;

                return (
                  <div
                    key={slot.id}
                    className={cn(
                      "flex flex-col justify-between rounded-2xl border p-4 transition",
                      slot.status === "available" &&
                        "border-teal-500/20 bg-teal-500/[0.03] hover:border-teal-500/40",
                      slot.status === "booked" && "border-[#0875F9]/20 bg-brand-soft/30",
                      slot.status === "blocked" && "border-line bg-surface/60",
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                          <Clock3 className="size-4 text-brand" />
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </p>
                        <SlotStatusBadge status={slot.status} />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {duration} minutes
                        {slot.consultationFee !== undefined
                          ? ` • Fee: ${formatCurrency(slot.consultationFee)}`
                          : ""}
                      </p>

                      {linkedAppointment ? (
                        <div className="mt-3 flex items-center justify-between rounded-xl border border-line bg-card px-3 py-2.5">
                          <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                            <UserRound className="size-3.5 text-brand" />
                            {linkedAppointment.patientName}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setDetailsId(linkedAppointment.id);
                              setDetailsOpen(true);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                          >
                            <Eye className="size-3.5" /> View
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {slot.status === "available" || slot.status === "blocked" ? (
                      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line/70 pt-3">
                        {isConfirming ? (
                          <>
                            <span className="mr-auto text-xs font-medium text-rose-600 dark:text-rose-300">
                              Remove slot?
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-8 rounded-lg px-2.5 text-xs"
                            >
                              Keep
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              onClick={async () => {
                                await removeSlot(slot.id);
                                setConfirmDeleteId(null);
                              }}
                              className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                              Remove
                            </Button>
                          </>
                        ) : (
                          <>
                            {slot.status === "available" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => openEditForm(slot)}
                                className="h-8 rounded-lg px-3 text-xs font-semibold text-foreground"
                              >
                                <Pencil className="mr-1.5 size-3.5" />
                                Edit
                              </Button>
                            ) : null}
                            {slot.status === "available" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => void blockSlot(slot.id)}
                                className="h-8 rounded-lg px-3 text-xs font-semibold text-foreground"
                              >
                                Block
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => void unblockSlot(slot.id)}
                                className="h-8 rounded-lg px-3 text-xs font-semibold text-brand"
                              >
                                Unblock
                              </Button>
                            )}
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirmDeleteId(slot.id)}
                              aria-label="Remove slot"
                              className="h-8 rounded-lg border-rose-500/20 px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                            >
                              <Trash2 className="size-3.5" />
                              <span className="sr-only">Remove slot</span>
                            </Button>
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="mt-4 border-t border-line/70 pt-3 text-[11px] text-muted-foreground">
                        {slot.status === "booked"
                          ? "Booked slots are linked to patient appointments."
                          : "Temporarily held for checkout and cannot be modified."}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <AppointmentDetailsSheet
        appointmentId={detailsId}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}

