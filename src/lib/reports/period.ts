import type { ReportPeriodKind } from "@/components/reports/types";

export function resolvePeriod(
  kind: ReportPeriodKind,
  year: number,
  month?: number,
  quarter?: number,
  half?: number
): { start: string; end: string } {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error("Select a valid year.");
  }

  if (kind === "monthly") {
    if (!month || month < 1 || month > 12) {
      throw new Error("Select a valid month.");
    }
    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 0));
    return { start: isoDate(start), end: isoDate(end) };
  }

  if (kind === "quarterly") {
    if (!quarter || quarter < 1 || quarter > 4) {
      throw new Error("Select a valid quarter.");
    }
    const startMonth = (quarter - 1) * 3;
    const start = new Date(Date.UTC(year, startMonth, 1));
    const end = new Date(Date.UTC(year, startMonth + 3, 0));
    return { start: isoDate(start), end: isoDate(end) };
  }

  if (kind === "semiannual") {
    if (!half || (half !== 1 && half !== 2)) {
      throw new Error("Select a valid half-year.");
    }
    const startMonth = half === 1 ? 0 : 6;
    const start = new Date(Date.UTC(year, startMonth, 1));
    const end = new Date(Date.UTC(year, startMonth + 6, 0));
    return { start: isoDate(start), end: isoDate(end) };
  }

  return {
    start: isoDate(new Date(Date.UTC(year, 0, 1))),
    end: isoDate(new Date(Date.UTC(year, 11, 31))),
  };
}

export function formatPeriodLabel(
  kind: ReportPeriodKind,
  start: string,
  end: string
): string {
  const startDate = parseDate(start);
  const endDate = parseDate(end);
  const year = startDate.getUTCFullYear();

  if (kind === "monthly") {
    return startDate.toLocaleString("en-PH", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }
  if (kind === "quarterly") {
    const quarter = Math.floor(startDate.getUTCMonth() / 3) + 1;
    return `Q${quarter} ${year}`;
  }
  if (kind === "semiannual") {
    return startDate.getUTCMonth() < 6
      ? `1st Half ${year}`
      : `2nd Half ${year}`;
  }
  if (kind === "yearly") {
    return String(year);
  }
  return `${start} to ${endDate.toISOString().slice(0, 10)}`;
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function parseDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
