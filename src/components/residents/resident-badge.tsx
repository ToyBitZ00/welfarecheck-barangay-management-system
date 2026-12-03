import { Badge } from "@/components/ui/primitives";
import type { ResidentBadgeProps, ResidentBadgeVariant } from "./types";

const variantClassName: Record<ResidentBadgeVariant, string> = {
  senior: "bg-badge-senior text-badge-ink",
  pwd: "bg-badge-pwd text-badge-ink-on-dark",
  solo_parent: "bg-badge-solo text-badge-ink",
  "4ps": "bg-badge-4ps text-badge-ink",
  recheck: "bg-badge-recheck text-badge-ink-on-dark text-xs",
  default: "bg-accent-muted text-badge-ink",
};

export default function ResidentBadge({
  label,
  variant = "default",
}: ResidentBadgeProps) {
  return (
    <Badge
      className={`inline-flex max-w-full items-center whitespace-nowrap rounded-pill px-2.5 py-1 text-xs font-medium shadow-soft ${variantClassName[variant]}`}
    >
      <span className="truncate">{label}</span>
    </Badge>
  );
}
