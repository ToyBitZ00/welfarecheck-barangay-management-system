"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole, type UserRole } from "@/lib/auth/roles";
import { resolvePeriod } from "@/lib/reports/period";
import type {
  ReportPeriodKind,
  ReportSnapshot,
  ReportTypeCode,
} from "@/components/reports/types";

const WRITE_ROLES: UserRole[] = ["admin", "secretary"];
const PERIOD_KINDS: ReportPeriodKind[] = [
  "monthly",
  "quarterly",
  "semiannual",
  "yearly",
];

function requireWrite(role: UserRole | null) {
  if (!role || !WRITE_ROLES.includes(role)) {
    throw new Error("Not authorized");
  }
}

async function actor(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<{ id: string; name: string }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authorized");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();
  return { id: user.id, name: profile?.full_name?.trim() || "Unknown" };
}

async function generateSnapshot(
  supabase: Awaited<ReturnType<typeof createClient>>,
  code: ReportTypeCode,
  periodStart: string,
  periodEnd: string
): Promise<ReportSnapshot> {
  if (code === "blotter_summary") {
    const { data, error } = await supabase.rpc("report_blotter_summary", {
      p_start: periodStart,
      p_end: periodEnd,
    });
    if (error) throw new Error(error.message);
    return data as ReportSnapshot;
  }
  if (code === "certificates_summary") {
    const { data, error } = await supabase.rpc("report_certificates_summary", {
      p_start: periodStart,
      p_end: periodEnd,
    });
    if (error) throw new Error(error.message);
    return data as ReportSnapshot;
  }
  const { data, error } = await supabase.rpc("report_population_summary");
  if (error) throw new Error(error.message);
  return data as ReportSnapshot;
}

export async function createReport(formData: FormData) {
  const role = await getCurrentRole();
  requireWrite(role);

  const typeId = String(formData.get("report_type_id") ?? "").trim();
  const periodKind = String(
    formData.get("period_kind") ?? ""
  ).trim() as ReportPeriodKind;
  const year = Number(formData.get("year"));
  const month = Number(formData.get("month") || 0);
  const quarter = Number(formData.get("quarter") || 0);
  const half = Number(formData.get("half") || 0);

  if (!typeId) throw new Error("Select a report type.");
  if (!PERIOD_KINDS.includes(periodKind)) {
    throw new Error("Select a valid period kind.");
  }

  const { start, end } = resolvePeriod(periodKind, year, month, quarter, half);
  const supabase = await createClient();
  const { data: reportType, error: typeError } = await supabase
    .from("report_types")
    .select("id, code, is_active")
    .eq("id", typeId)
    .maybeSingle();
  if (typeError || !reportType || !reportType.is_active) {
    throw new Error("Select a valid report type.");
  }

  const who = await actor(supabase);
  const snapshot = await generateSnapshot(
    supabase,
    reportType.code as ReportTypeCode,
    start,
    end
  );

  const { data: row, error } = await supabase
    .from("report_submissions")
    .insert({
      report_type_id: typeId,
      period_kind: periodKind,
      period_start: start,
      period_end: end,
      status: "draft",
      snapshot,
      generated_at: new Date().toISOString(),
      generated_by: who.id,
      generated_by_name: who.name,
    })
    .select("id")
    .single();

  if (error || !row)
    throw new Error(error?.message ?? "Unable to create report.");

  revalidatePath("/dashboard/reports");
  redirect(`/dashboard/reports/${row.id}`);
}

export async function regenerateReport(id: string) {
  const role = await getCurrentRole();
  requireWrite(role);

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("report_submissions")
    .select("id, status, period_start, period_end, report_types(code)")
    .eq("id", id)
    .maybeSingle();
  if (error || !row) throw new Error("Report not found.");
  if (row.status !== "draft")
    throw new Error("Only drafts can be regenerated.");

  const type = Array.isArray(row.report_types)
    ? row.report_types[0]
    : row.report_types;
  if (!type?.code) throw new Error("Report type is missing.");

  const who = await actor(supabase);
  const snapshot = await generateSnapshot(
    supabase,
    type.code as ReportTypeCode,
    row.period_start,
    row.period_end
  );

  const { error: updateError } = await supabase
    .from("report_submissions")
    .update({
      snapshot,
      generated_at: new Date().toISOString(),
      generated_by: who.id,
      generated_by_name: who.name,
    })
    .eq("id", id)
    .eq("status", "draft");
  if (updateError) throw new Error(updateError.message);

  revalidatePath("/dashboard/reports");
  revalidatePath(`/dashboard/reports/${id}`);
  revalidatePath(`/dashboard/reports/${id}/print`);
}

export async function submitReport(id: string) {
  const role = await getCurrentRole();
  requireWrite(role);

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("report_submissions")
    .select("id, status, snapshot")
    .eq("id", id)
    .maybeSingle();
  if (error || !row) throw new Error("Report not found.");
  if (row.status !== "draft") throw new Error("Report is already submitted.");
  if (!row.snapshot) throw new Error("Generate the report before submitting.");

  const who = await actor(supabase);
  const { error: updateError } = await supabase
    .from("report_submissions")
    .update({
      status: "submitted",
      submitted_at: new Date().toISOString(),
      submitted_by: who.id,
      submitted_by_name: who.name,
    })
    .eq("id", id)
    .eq("status", "draft");
  if (updateError) throw new Error(updateError.message);

  revalidatePath("/dashboard/reports");
  revalidatePath(`/dashboard/reports/${id}`);
  revalidatePath(`/dashboard/reports/${id}/print`);
}

export async function saveReportNotes(id: string, formData: FormData) {
  const role = await getCurrentRole();
  requireWrite(role);

  const notes = String(formData.get("notes") ?? "").trim();
  if (notes.length > 2000) throw new Error("Notes are too long.");

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("report_submissions")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();
  if (error || !row) throw new Error("Report not found.");
  if (row.status !== "draft")
    throw new Error("Submitted reports are read-only.");

  const { error: updateError } = await supabase
    .from("report_submissions")
    .update({ notes: notes || null })
    .eq("id", id)
    .eq("status", "draft");
  if (updateError) throw new Error(updateError.message);

  revalidatePath(`/dashboard/reports/${id}`);
}

export async function deleteReport(id: string) {
  const role = await getCurrentRole();
  requireWrite(role);

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("report_submissions")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();
  if (error || !row) throw new Error("Report not found.");
  if (row.status !== "draft")
    throw new Error("Submitted reports cannot be deleted.");

  const { error: deleteError } = await supabase
    .from("report_submissions")
    .delete()
    .eq("id", id)
    .eq("status", "draft");
  if (deleteError) throw new Error(deleteError.message);

  revalidatePath("/dashboard/reports");
  redirect("/dashboard/reports");
}
