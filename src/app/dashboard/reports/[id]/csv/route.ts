import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { snapshotToCsv } from "@/lib/reports/csv";
import type {
  ReportSnapshot,
  ReportTypeCode,
} from "@/components/reports/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "captain"].includes(role)) {
    return new NextResponse("Not authorized", { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("report_submissions")
    .select("snapshot, report_types(code, name)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return new NextResponse("Report not found", { status: 404 });
  }
  if (!data.snapshot) {
    return new NextResponse("Generate the report before exporting CSV.", {
      status: 400,
    });
  }

  const reportType = Array.isArray(data.report_types)
    ? data.report_types[0]
    : data.report_types;
  const typeCode = (reportType?.code ?? "blotter_summary") as ReportTypeCode;
  const csv = snapshotToCsv(typeCode, data.snapshot as ReportSnapshot);
  const safeName = (reportType?.name ?? "report")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeName}-${id.slice(0, 8)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
