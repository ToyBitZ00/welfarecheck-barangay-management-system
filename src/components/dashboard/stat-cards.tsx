import Link from "next/link";
import { StatCardIcon } from "./stat-card-icons";
import type { DashboardStatCard } from "./types";

export default function StatCards({ cards }: { cards: DashboardStatCard[] }) {
  if (!cards.length) {
    return <p className="text-sm text-ink-muted">No counts available.</p>;
  }

  return (
    <ul className="wc-stat-grid">
      {cards.map((card) => (
        <li key={card.key}>
          <Link href={card.href} className="wc-stat-card">
            <div className="wc-stat-copy">
              <p className="wc-stat-label">{card.label}</p>
              <p className="wc-stat-value">{card.value}</p>
            </div>
            <span className="wc-stat-divider" aria-hidden="true" />
            <StatCardIcon statKey={card.key} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
