import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ReportListView from "@/components/reports/report-list-view";
import type {
  ReportListRow,
  ReportStatus,
  ReportType,
  ReportTypeCode,
} from "@/components/reports/types";

const typeCodes = [
  "blotter_summary",
  "certificates_summary",
  "population_summary",
] as const;
const statuses = ["draft", "submitted"] as const;

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; year?: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { type, status, year } = await searchParams;
  const typeFilter = typeCodes.includes(type as (typeof typeCodes)[number])
    ? (type as ReportTypeCode)
    : "";
  const statusFilter = statuses.includes(status as (typeof statuses)[number])
    ? (status as ReportStatus)
    : "";
  const yearFilter = year && /^\d{4}$/.test(year) ? year : "";

  const supabase = await createClient();
  const [{ data: reportTypes }, { data: submissions, error }] =
    await Promise.all([
      supabase
        .from("report_types")
        .select("id, code, name, description, is_active, sort_order")
        .eq("is_active", true)
        .order("sort_order"),
      supabase
        .from("report_submissions")
        .select(
          "id, status, period_kind, period_start, period_end, generated_at, submitted_at, submitted_by_name, report_types(code, name)"
        )
        .order("created_at", { ascending: false }),
    ]);

  if (error) {
    return (
      <p className="text-sm text-red-600">Unable to load report submissions.</p>
    );
  }

  const rows: ReportListRow[] = (submissions ?? [])
    .map((row) => {
      const reportType = Array.isArray(row.report_types)
        ? row.report_types[0]
        : row.report_types;
      return {
        id: row.id,
        status: row.status as ReportStatus,
        period_kind: row.period_kind,
        period_start: row.period_start,
        period_end: row.period_end,
        generated_at: row.generated_at,
        submitted_at: row.submitted_at,
        submitted_by_name: row.submitted_by_name,
        type_code: (reportType?.code ?? "blotter_summary") as ReportTypeCode,
        type_name: reportType?.name ?? "Report",
      };
    })
    .filter((row) => {
      if (typeFilter && row.type_code !== typeFilter) return false;
      if (statusFilter && row.status !== statusFilter) return false;
      if (yearFilter && !row.period_start.startsWith(yearFilter)) return false;
      return true;
    });

  const years = Array.from(
    new Set(
      (submissions ?? []).map((row) => String(row.period_start).slice(0, 4))
    )
  ).sort((a, b) => b.localeCompare(a));

  return (
    <ReportListView
      rows={rows}
      reportTypes={(reportTypes ?? []) as ReportType[]}
      filters={{ type: typeFilter, status: statusFilter, year: yearFilter }}
      years={years}
      canCreate={role === "admin" || role === "secretary"}
    />
  );
}
