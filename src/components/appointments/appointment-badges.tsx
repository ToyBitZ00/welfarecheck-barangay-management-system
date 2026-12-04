import { Badge } from "@/components/ui/primitives";
import type { AppointmentStatus } from "./types";

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
};

const STATUS_CLASS: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-900",
  confirmed: "bg-sky-50 text-sky-900",
  completed: "bg-emerald-50 text-emerald-900",
  cancelled: "bg-stone-100 text-stone-700",
  no_show: "bg-rose-50 text-rose-900",
};

export function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  return (
    <Badge
      className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[status]}`}
    >
      {STATUS_LABEL[status]}
    </Badge>
  );
}
