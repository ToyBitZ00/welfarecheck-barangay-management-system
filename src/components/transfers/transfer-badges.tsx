import type { TransferDirection, TransferStatus } from "./types";

const statusClass: Record<TransferStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  endorsed: "bg-blue-100 text-blue-900",
  accepted: "bg-green-100 text-green-900",
  cancelled: "bg-gray-100 text-gray-700",
};

const statusLabel: Record<TransferStatus, string> = {
  pending: "Pending",
  endorsed: "Endorsed",
  accepted: "Accepted",
  cancelled: "Cancelled",
};

export function TransferStatusBadge({ status }: { status: TransferStatus }) {
  return (
    <span
      className={`rounded px-2 py-1 text-xs font-medium ${statusClass[status]}`}
    >
      {statusLabel[status]}
    </span>
  );
}

export function TransferDirectionBadge({
  direction,
}: {
  direction: TransferDirection;
}) {
  return (
    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800">
      {direction === "out" ? "Transfer out" : "Transfer in"}
    </span>
  );
}
