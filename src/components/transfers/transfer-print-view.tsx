import Link from "next/link";
import TransferPrintButton from "./transfer-print-button";
import type { TransferPrintProps } from "./types";

function personName(snapshot: TransferPrintProps["snapshot"]) {
  return [snapshot.first_name, snapshot.middle_name, snapshot.last_name]
    .filter(Boolean)
    .join(" ");
}

function formatDate(value?: string) {
  if (!value) return "—";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = dateOnly ? new Date(`${value}T00:00:00+08:00`) : new Date(value);
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default function TransferPrintView({
  transfer,
  snapshot,
}: TransferPrintProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <style>{`@page { size: 8.5in 11in; margin: 0.6in; }
        @media print {
          button, nav, .no-print { display: none !important; }
          .endorsement-sheet { box-shadow: none !important; margin: 0 !important; max-width: none !important; }
        }`}</style>
      <div className="no-print mb-4 flex flex-wrap gap-3">
        <TransferPrintButton />
        <Link
          href={`/dashboard/transfers/${transfer.id}`}
          className="px-2 py-2 text-sm underline"
        >
          Back to transfer
        </Link>
      </div>

      <article className="endorsement-sheet mx-auto max-w-[7.3in] bg-white p-8 text-black">
        <header className="mb-8 text-center">
          <p>Republic of the Philippines</p>
          <p>Province of {snapshot.from_province || "—"}</p>
          <p>Municipality of {snapshot.from_municipality || "—"}</p>
          <p className="font-semibold">
            Barangay {snapshot.from_barangay || "—"}
          </p>
          <h1 className="mt-6 text-xl font-bold underline">
            Certificate of Transfer / Endorsement
          </h1>
        </header>

        <p className="mb-6 text-sm leading-relaxed">
          This is to certify that{" "}
          <strong>{personName(snapshot) || "—"}</strong>, born on{" "}
          {formatDate(snapshot.birthdate)},
          {snapshot.sex ? ` ${snapshot.sex},` : ""}
          {snapshot.civil_status ? ` ${snapshot.civil_status},` : ""}
          {snapshot.purok ? ` of Purok ${snapshot.purok},` : ""} is endorsed for
          transfer from Barangay {snapshot.from_barangay || "—"} to Barangay{" "}
          {snapshot.to_barangay || "—"}
          {snapshot.to_municipality ? `, ${snapshot.to_municipality}` : ""}
          {snapshot.to_province ? `, ${snapshot.to_province}` : ""}.
        </p>

        <dl className="mb-10 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-gray-600">Endorsed by</dt>
            <dd>{snapshot.endorsed_by_name || "—"}</dd>
          </div>
          <div>
            <dt className="text-gray-600">Date endorsed</dt>
            <dd>{formatDate(snapshot.endorsed_at)}</dd>
          </div>
        </dl>

        <footer className="mt-16 text-sm">
          <p className="mb-10">Certified correct:</p>
          <p className="font-medium">
            {snapshot.endorsed_by_name || "________________"}
          </p>
          <p>Barangay Official</p>
        </footer>
      </article>
    </div>
  );
}
