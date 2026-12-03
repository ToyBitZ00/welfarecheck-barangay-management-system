import { Badge } from "@/components/ui/primitives";
import type { DistributionStatus, ProgramStatus } from "./types";

const statusClass: Record<ProgramStatus, string> = {
  draft: "rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700",
  active: "rounded bg-green-100 px-2 py-0.5 text-xs text-green-800",
  closed: "rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800",
};

const distClass: Record<DistributionStatus, string> = {
  draft: "rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700",
  finalized: "rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-800",
};

export function ProgramStatusBadge({ status }: { status: ProgramStatus }) {
  return <Badge className={statusClass[status]}>{status}</Badge>;
}

export function DistributionStatusBadge({
  status,
}: {
  status: DistributionStatus;
}) {
  return <Badge className={distClass[status]}>{status}</Badge>;
}
