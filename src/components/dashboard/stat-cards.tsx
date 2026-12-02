import Link from "next/link";
import type { DashboardStatCard } from "./types";

export default function StatCards({ cards }: { cards: DashboardStatCard[] }) {
  if (!cards.length) {
    return <p className="text-sm text-gray-600">No counts available.</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <li key={card.key}>
          <Link
            href={card.href}
            className="block rounded-control border p-4 hover:bg-gray-50"
          >
            <p className="text-sm text-gray-600">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {card.value}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
