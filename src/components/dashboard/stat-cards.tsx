import Link from "next/link";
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
            <p className="wc-stat-label">{card.label}</p>
            <p className="wc-stat-value">{card.value}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
