import Link from "next/link";
import type { DashboardQuickAction } from "./types";

function isPrimaryAction(label: string) {
  return label.startsWith("New ");
}

export default function QuickActions({
  actions,
}: {
  actions: DashboardQuickAction[];
}) {
  if (!actions.length) return null;

  return (
    <section className="wc-dash-section">
      <h2 className="wc-dash-section-title">Quick actions</h2>
      <ul className="wc-quick-actions">
        {actions.map((action) => {
          const primary = isPrimaryAction(action.label);
          return (
            <li key={action.label}>
              <Link
                href={action.href}
                target={action.external ? "_blank" : undefined}
                rel={action.external ? "noreferrer" : undefined}
                className={
                  primary ? "wc-quick-btn wc-quick-btn-primary" : "wc-quick-btn"
                }
              >
                {primary && <span aria-hidden="true">+</span>}
                {action.label}
                {action.external ? " ↗" : ""}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
