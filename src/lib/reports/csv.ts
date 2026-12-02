import type {
  BlotterSummarySnapshot,
  CertificatesSummarySnapshot,
  PopulationSummarySnapshot,
  ReportSnapshot,
  ReportTypeCode,
} from "@/components/reports/types";

/** Prefix formula-like cells so spreadsheets treat them as text. */
export function csvCell(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  const guarded = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(guarded)) {
    return `"${guarded.replace(/"/g, '""')}"`;
  }
  return guarded;
}

export function snapshotToCsv(
  typeCode: ReportTypeCode,
  snapshot: ReportSnapshot
): string {
  const lines: string[] = [];

  if (typeCode === "blotter_summary") {
    const data = snapshot as BlotterSummarySnapshot;
    lines.push(["section", "key", "value"].map(csvCell).join(","));
    lines.push(["total", "total", data.total].map(csvCell).join(","));
    lines.push(
      ["by_type", "formal_complaint", data.by_type.formal_complaint]
        .map(csvCell)
        .join(",")
    );
    lines.push(
      ["by_type", "record_only", data.by_type.record_only]
        .map(csvCell)
        .join(",")
    );
    for (const [key, value] of Object.entries(data.formal_by_status)) {
      lines.push(["formal_by_status", key, value].map(csvCell).join(","));
    }
    lines.push(["by_category", "code", "name", "count"].map(csvCell).join(","));
    for (const row of data.by_category) {
      lines.push(
        ["by_category", row.code, row.name, row.count].map(csvCell).join(",")
      );
    }
    return lines.join("\r\n");
  }

  if (typeCode === "certificates_summary") {
    const data = snapshot as CertificatesSummarySnapshot;
    lines.push(["section", "key", "value"].map(csvCell).join(","));
    lines.push(["total", "total", data.total].map(csvCell).join(","));
    lines.push(
      ["fees_total", "fees_total", data.fees_total].map(csvCell).join(",")
    );
    lines.push(
      ["by_type", "code", "name", "count", "fees"].map(csvCell).join(",")
    );
    for (const row of data.by_type) {
      lines.push(
        ["by_type", row.code, row.name, row.count, row.fees]
          .map(csvCell)
          .join(",")
      );
    }
    lines.push(["by_purpose", "purpose", "count"].map(csvCell).join(","));
    for (const row of data.by_purpose) {
      lines.push(["by_purpose", row.purpose, row.count].map(csvCell).join(","));
    }
    return lines.join("\r\n");
  }

  const data = snapshot as PopulationSummarySnapshot;
  lines.push(["section", "key", "value"].map(csvCell).join(","));
  lines.push(["as_of", "as_of", data.as_of].map(csvCell).join(","));
  lines.push(["total", "total", data.total].map(csvCell).join(","));
  for (const [key, value] of Object.entries(data.by_sex)) {
    lines.push(["by_sex", key, value].map(csvCell).join(","));
  }
  for (const [key, value] of Object.entries(data.by_civil_status)) {
    lines.push(["by_civil_status", key, value].map(csvCell).join(","));
  }
  for (const [key, value] of Object.entries(data.by_age_group)) {
    lines.push(["by_age_group", key, value].map(csvCell).join(","));
  }
  for (const [key, value] of Object.entries(data.sectors)) {
    lines.push(["sectors", key, value].map(csvCell).join(","));
  }
  lines.push(
    ["households", "households", data.households].map(csvCell).join(",")
  );
  lines.push(["by_purok", "purok", "count"].map(csvCell).join(","));
  for (const row of data.by_purok) {
    lines.push(["by_purok", row.purok, row.count].map(csvCell).join(","));
  }
  return lines.join("\r\n");
}
