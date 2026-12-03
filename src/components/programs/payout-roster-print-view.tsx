import Link from "next/link";
import ProgramPrintButton from "./program-print-button";
import type { PayoutRosterPrintProps } from "./types";

function personName(row: {
  first_name: string;
  middle_name: string | null;
  last_name: string;
}) {
  return [row.first_name, row.middle_name, row.last_name]
    .filter(Boolean)
    .join(" ");
}

export default function PayoutRosterPrintView({
  program,
  distribution,
  payouts,
}: PayoutRosterPrintProps) {
  const total = payouts.reduce(
    (sum, payout) => sum + Number(payout.amount || 0),
    0
  );

  return (
    <div className="mx-auto max-w-4xl">
      <style>{`@page { size: 8.5in 11in; margin: 0.5in; }
        @media print {
          button, nav, .no-print { display: none !important; }
          .print-sheet { box-shadow: none !important; margin: 0 !important; max-width: none !important; }
        }`}</style>
      <div className="no-print mb-4 flex flex-wrap gap-3">
        <ProgramPrintButton />
        <Link
          href={`/dashboard/programs/${program.id}/distributions/${distribution.id}`}
          className="px-2 py-2 text-sm underline"
        >
          Back to distribution
        </Link>
      </div>

      <article className="print-sheet bg-white p-6 text-black">
        <header className="mb-6 text-center">
          <p className="text-sm">Barangay Buga — Ayuda / Payout Roster</p>
          <h1 className="mt-2 text-xl font-bold">{distribution.title}</h1>
          <p className="text-sm text-gray-700">
            {program.title} · {distribution.distribution_date} ·{" "}
            <span className="capitalize">{distribution.status}</span>
          </p>
        </header>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border-b py-2 text-left">#</th>
              <th className="border-b py-2 text-left">Name</th>
              <th className="border-b py-2 text-left">Purok</th>
              <th className="border-b py-2 text-right">Amount</th>
              <th className="border-b py-2 text-left">Received</th>
              <th className="border-b py-2 text-left">Signature</th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((payout, index) => (
              <tr key={payout.id}>
                <td className="border-b py-2">{index + 1}</td>
                <td className="border-b py-2">
                  {payout.resident
                    ? personName(payout.resident)
                    : payout.resident_id}
                </td>
                <td className="border-b py-2">
                  {payout.resident?.purok || "—"}
                </td>
                <td className="border-b py-2 text-right">
                  {Number(payout.amount).toFixed(2)}
                </td>
                <td className="border-b py-2">
                  {payout.received ? "Yes" : "No"}
                </td>
                <td className="border-b py-2">______________</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="py-3 font-semibold" colSpan={3}>
                Total
              </td>
              <td className="py-3 text-right font-semibold">
                {total.toFixed(2)}
              </td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
        {!payouts.length && (
          <p className="mt-4 text-sm text-gray-600">No payouts recorded.</p>
        )}
      </article>
    </div>
  );
}
