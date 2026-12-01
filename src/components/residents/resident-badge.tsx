import { Badge } from "@/components/ui/primitives";
import type { ResidentBadgeProps } from "./types";

export default function ResidentBadge({ label }: ResidentBadgeProps) {
  return (
    <Badge className="inline-block rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
      {label}
    </Badge>
  );
}
