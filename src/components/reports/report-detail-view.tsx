import Link from "next/link";
import { Button, PageHeader, Textarea } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import ReportSnapshotTables from "./report-snapshot-tables";
import type { ReportDetailProps } from "./types";

export default function ReportDetailView({
  submission,
  typeCode,
  typeName,
  canWrite,
  regenerate,
  submitReport,
  saveNotes,
  deleteReport,
  error,
}: ReportDetailProps) {
  const isDraft = submission.status === "draft";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeader
            title={typeName}
            titleClassName="text-2xl font-semibold"
          />
          <p className="mt-1 text-sm text-gray-600">
            {submission.period_start} – {submission.period_end} (
            {submission.period_kind}) ·{" "}
            <span className="capitalize">{submission.status}</span>
          </p>
          <p className="text-sm text-gray-600">
            Generated at: {formatDateTime(submission.generated_at)}
            {submission.generated_by_name
              ? ` by ${submission.generated_by_name}`
              : ""}
          </p>
          {submission.submitted_at && (
            <p className="text-sm text-gray-600">
              Submitted at: {formatDateTime(submission.submitted_at)}
              {submission.submitted_by_name
                ? ` by ${submission.submitted_by_name}`
                : ""}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href={`/dashboard/reports/${submission.id}/print`}
            className="rounded-control border px-3 py-2"
          >
            Print
          </Link>
          <Link
            href={`/dashboard/reports/${submission.id}/csv`}
            className="rounded-control border px-3 py-2"
          >
            Download CSV
          </Link>
          <Link
            href="/dashboard/reports"
            className="rounded-control border px-3 py-2"
          >
            Back
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {!isDraft && (
        <p className="mb-4 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
          Submitted reports are read-only. Create a new report for the same
          period to correct figures.
        </p>
      )}

      {canWrite && isDraft && (
        <div className="mb-4 flex flex-wrap gap-2">
          <form action={regenerate}>
            <Button className="rounded-control border px-3 py-2 text-sm">
              Regenerate
            </Button>
          </form>
          <form action={submitReport}>
            <ConfirmDialog
              confirmation="Mark this report as submitted? The snapshot shown will be frozen and become read-only."
              className="rounded-control bg-action px-3 py-2 text-sm text-white"
            >
              Mark as submitted
            </ConfirmDialog>
          </form>
          <form action={deleteReport}>
            <ConfirmDialog
              confirmation="Delete this draft report?"
              className="rounded-control border border-red-300 px-3 py-2 text-sm text-red-700"
            >
              Delete
            </ConfirmDialog>
          </form>
        </div>
      )}

      <ReportSnapshotTables
        typeCode={typeCode}
        snapshot={submission.snapshot}
      />

      <section className="mt-8">
        <h2 className="mb-2 text-sm font-semibold">Notes</h2>
        {canWrite && isDraft ? (
          <form action={saveNotes} className="grid max-w-xl gap-2">
            <Textarea
              name="notes"
              rows={4}
              defaultValue={submission.notes ?? ""}
              className="w-full rounded-control border p-control text-sm"
            />
            <Button className="w-fit rounded-control border px-3 py-2 text-sm">
              Save notes
            </Button>
          </form>
        ) : (
          <p className="whitespace-pre-wrap text-sm text-gray-700">
            {submission.notes?.trim() || "No notes."}
          </p>
        )}
      </section>
    </div>
  );
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
