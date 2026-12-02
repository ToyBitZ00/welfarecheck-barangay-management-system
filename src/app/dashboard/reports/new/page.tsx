import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ReportNewForm from "@/components/reports/report-new-form";
import { createReport } from "../actions";
import type { ReportType } from "@/components/reports/types";

export default async function NewReportPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard/reports");
  }

  const supabase = await createClient();
  const { data: reportTypes, error } = await supabase
    .from("report_types")
    .select("id, code, name, description, is_active, sort_order")
    .eq("is_active", true)
    .order("sort_order");

  if (error) {
    return (
      <ReportNewForm
        reportTypes={[]}
        createReport={createReport}
        error="Unable to load report types. Apply migration 010 first."
      />
    );
  }

  return (
    <ReportNewForm
      reportTypes={(reportTypes ?? []) as ReportType[]}
      createReport={createReport}
    />
  );
}
