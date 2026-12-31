import type { AppointmentStatus, SlotStatus } from "@/types/dashboard";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const appointmentStatusClasses: Record<AppointmentStatus, { badge: string; dot: string }> = {
  pending: { badge: "border-amber-500/25 bg-amber-500/10 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300", dot: "bg-amber-500" },
  confirmed: { badge: "border-[#0875F9]/25 bg-[#0875F9]/10 text-[#0875F9] hover:bg-[#0875F9]/10 dark:text-blue-300", dot: "bg-[#0875F9]" },
  completed: { badge: "border-teal-500/25 bg-teal-500/10 text-teal-700 hover:bg-teal-500/10 dark:text-teal-300", dot: "bg-[#08BFAF]" },
  rejected: { badge: "border-rose-500/25 bg-rose-500/10 text-rose-600 hover:bg-rose-500/10 dark:text-rose-300", dot: "bg-rose-500" },
  cancelled: { badge: "border-slate-400/30 bg-slate-400/12 text-slate-600 hover:bg-slate-400/12 dark:text-slate-300", dot: "bg-slate-400" },
  expired: { badge: "border-slate-400/30 bg-slate-400/10 text-slate-500 hover:bg-slate-400/10 dark:text-slate-400", dot: "bg-slate-300" },
};

const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
  expired: "Expired",
};

export function AppointmentStatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  const styles = appointmentStatusClasses[status];
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", styles.badge, className)}
    >
      <span className={cn("size-1.5 rounded-full", styles.dot)} />
      {appointmentStatusLabels[status]}
    </Badge>
  );
}

const slotStatusConfig: Record<SlotStatus, { label: string; badge: string; dot: string }> = {
  available: { label: "Available", badge: "border-teal-500/25 bg-teal-500/10 text-teal-700 hover:bg-teal-500/10 dark:text-teal-300", dot: "bg-[#08BFAF]" },
  booked: { label: "Booked", badge: "border-[#0875F9]/25 bg-[#0875F9]/10 text-[#0875F9] hover:bg-[#0875F9]/10 dark:text-blue-300", dot: "bg-[#0875F9]" },
  blocked: { label: "Blocked", badge: "border-slate-400/30 bg-slate-400/12 text-slate-600 hover:bg-slate-400/12 dark:text-slate-300", dot: "bg-slate-400" },
  held: { label: "Held", badge: "border-amber-500/25 bg-amber-500/10 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300", dot: "bg-amber-500" },
};

export function SlotStatusBadge({ status }: { status: SlotStatus }) {
  const config = slotStatusConfig[status];
  return (
    <Badge variant="outline" className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", config.badge)}>
      <span className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </Badge>
  );
}

