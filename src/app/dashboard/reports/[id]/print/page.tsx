import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { formatPeriodLabel } from "@/lib/reports/period";
import ReportPrintView from "@/components/reports/report-print-view";
import type {
  ReportPeriodKind,
  ReportSnapshot,
  ReportTypeCode,
} from "@/components/reports/types";

export default async function ReportPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { id } = await params;
  const supabase = await createClient();
  const [{ data, error }, { data: settings }, { data: official }, userResult] =
    await Promise.all([
      supabase
        .from("report_submissions")
        .select(
          "period_kind, period_start, period_end, snapshot, generated_at, report_types(code, name)"
        )
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("barangay_settings")
        .select("barangay, municipality, province")
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("barangay_officials")
        .select("full_name")
        .eq("position_code", "punong_barangay")
        .maybeSingle(),
      supabase.auth.getUser(),
    ]);

  if (error) {
    return <p className="text-sm text-red-600">Unable to load this report.</p>;
  }
  if (!data) notFound();

  const reportType = Array.isArray(data.report_types)
    ? data.report_types[0]
    : data.report_types;
  const typeCode = (reportType?.code ?? "blotter_summary") as ReportTypeCode;

  let preparedBy = "—";
  const user = userResult.data.user;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    preparedBy = profile?.full_name?.trim() || "—";
  }

  const generatedAt = data.generated_at
    ? new Intl.DateTimeFormat("en-PH", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "long",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(data.generated_at))
    : null;

  return (
    <ReportPrintView
      header={{
        barangay: settings?.barangay ?? "",
        municipality: settings?.municipality ?? "",
        province: settings?.province ?? "",
      }}
      title={reportType?.name ?? "Report"}
      periodLabel={formatPeriodLabel(
        data.period_kind as ReportPeriodKind,
        data.period_start,
        data.period_end
      )}
      typeCode={typeCode}
      snapshot={data.snapshot as ReportSnapshot | null}
      generatedAt={generatedAt}
      preparedBy={preparedBy}
      punongBarangay={official?.full_name?.trim() || ""}
    />
  );
}
