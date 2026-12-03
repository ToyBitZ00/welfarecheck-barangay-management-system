import { Badge } from "@/components/ui/primitives";
import type { BlotterStatus, BlotterType } from "./types";

export function BlotterTypeBadge({ type }: { type: BlotterType }) {
  return (
    <Badge className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-900">
      {type === "formal_complaint" ? "Formal complaint" : "Record only"}
    </Badge>
  );
}

export function BlotterStatusBadge({ status }: { status: BlotterStatus }) {
  const colors: Record<BlotterStatus, string> = {
    open: "bg-amber-100 text-amber-900",
    under_mediation: "bg-purple-100 text-purple-900",
    settled: "bg-green-100 text-green-900",
    endorsed: "bg-blue-100 text-blue-900",
    dismissed: "bg-gray-200 text-gray-800",
    closed: "bg-gray-200 text-gray-800",
  };
  return (
    <Badge className={`rounded px-2 py-1 text-xs ${colors[status]}`}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
