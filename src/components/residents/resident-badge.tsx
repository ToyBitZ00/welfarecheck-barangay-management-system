import { Badge } from "@/components/ui/primitives";
import type { ResidentBadgeProps, ResidentBadgeVariant } from "./types";

const variantClassName: Record<ResidentBadgeVariant, string> = {
  senior: "wc-badge-senior",
  pwd: "wc-badge-pwd",
  solo_parent: "wc-badge-solo",
  "4ps": "wc-badge-4ps",
  recheck: "wc-badge-recheck",
  default: "wc-badge-default",
};

export default function ResidentBadge({
  label,
  variant = "default",
}: ResidentBadgeProps) {
  return (
    <Badge className={`wc-badge ${variantClassName[variant]}`}>
      <span className="truncate">{label}</span>
    </Badge>
  );
}
