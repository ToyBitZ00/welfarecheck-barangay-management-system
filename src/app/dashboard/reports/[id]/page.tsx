import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ReportDetailView from "@/components/reports/report-detail-view";
import {
  deleteReport,
  regenerateReport,
  saveReportNotes,
  submitReport,
} from "../actions";
import type {
  ReportSnapshot,
  ReportSubmission,
  ReportTypeCode,
} from "@/components/reports/types";

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("report_submissions")
    .select(
      "id, report_type_id, period_kind, period_start, period_end, status, snapshot, generated_at, generated_by, generated_by_name, submitted_at, submitted_by, submitted_by_name, notes, created_at, report_types(id, code, name)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return <p className="text-sm text-red-600">Unable to load this report.</p>;
  }
  if (!data) notFound();

  const reportType = Array.isArray(data.report_types)
    ? data.report_types[0]
    : data.report_types;
  const typeCode = (reportType?.code ?? "blotter_summary") as ReportTypeCode;
  const canWrite = role === "admin" || role === "secretary";

  const submission: ReportSubmission = {
    id: data.id,
    report_type_id: data.report_type_id,
    period_kind: data.period_kind,
    period_start: data.period_start,
    period_end: data.period_end,
    status: data.status,
    snapshot: data.snapshot as ReportSnapshot | null,
    generated_at: data.generated_at,
    generated_by: data.generated_by,
    generated_by_name: data.generated_by_name,
    submitted_at: data.submitted_at,
    submitted_by: data.submitted_by,
    submitted_by_name: data.submitted_by_name,
    notes: data.notes,
    created_at: data.created_at,
    report_types: reportType
      ? {
          id: reportType.id,
          code: reportType.code as ReportTypeCode,
          name: reportType.name,
        }
      : null,
  };

  return (
    <ReportDetailView
      submission={submission}
      typeCode={typeCode}
      typeName={reportType?.name ?? "Report"}
      canWrite={canWrite}
      regenerate={regenerateReport.bind(null, id)}
      submitReport={submitReport.bind(null, id)}
      saveNotes={saveReportNotes.bind(null, id)}
      deleteReport={deleteReport.bind(null, id)}
    />
  );
}
