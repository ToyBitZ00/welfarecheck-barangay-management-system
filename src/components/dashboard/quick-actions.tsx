import Link from "next/link";
import type { DashboardQuickAction } from "./types";

export default function QuickActions({
  actions,
}: {
  actions: DashboardQuickAction[];
}) {
  if (!actions.length) return null;

  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">Quick actions</h2>
      <ul className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <li key={action.label}>
            <Link
              href={action.href}
              target={action.external ? "_blank" : undefined}
              rel={action.external ? "noreferrer" : undefined}
              className="inline-block rounded-control border px-3 py-2 text-sm hover:bg-gray-50"
            >
              {action.label}
              {action.external ? " ↗" : ""}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
