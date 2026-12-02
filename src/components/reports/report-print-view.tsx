import Link from "next/link";
import ReportSnapshotTables from "./report-snapshot-tables";
import ReportPrintButton from "./report-print-button";
import type { ReportPrintProps } from "./types";

export default function ReportPrintView({
  header,
  title,
  periodLabel,
  typeCode,
  snapshot,
  generatedAt,
  preparedBy,
  punongBarangay,
}: ReportPrintProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <style>{`@page { size: 8.5in 11in; margin: 0.5in; }
        @media print {
          button, nav, .no-print { display: none !important; }
          .report-sheet { box-shadow: none !important; margin: 0 !important; max-width: none !important; }
        }`}</style>
      <div className="no-print mb-4 flex flex-wrap gap-3">
        <ReportPrintButton />
        <Link href="/dashboard/reports" className="px-2 py-2 text-sm underline">
          Back to reports
        </Link>
      </div>

      <article className="report-sheet mx-auto max-w-[7.3in] bg-white p-8 text-black">
        <header className="mb-8 text-center">
          <p>Republic of the Philippines</p>
          <p>Province of {header.province || "—"}</p>
          <p>Municipality of {header.municipality || "—"}</p>
          <p className="font-semibold">Barangay {header.barangay || "—"}</p>
          <h1 className="mt-6 text-xl font-bold underline">{title}</h1>
          <p className="mt-2 text-sm">Period: {periodLabel}</p>
          {generatedAt && (
            <p className="text-sm text-gray-700">Generated: {generatedAt}</p>
          )}
        </header>

        <ReportSnapshotTables typeCode={typeCode} snapshot={snapshot} />

        <footer className="mt-12 grid gap-10 text-sm sm:grid-cols-2">
          <div>
            <p className="mb-8">Prepared by:</p>
            <p className="font-medium">{preparedBy}</p>
          </div>
          <div>
            <p className="mb-8">Noted by:</p>
            <p className="font-medium">
              {punongBarangay || "________________"}
            </p>
            <p>Punong Barangay</p>
          </div>
        </footer>
      </article>
    </div>
  );
}
