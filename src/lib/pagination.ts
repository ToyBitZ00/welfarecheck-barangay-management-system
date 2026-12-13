export const PAGE_SIZE = 25;

export type PageInfo = {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  from: number;
  to: number;
};

/** Parse 1-based `page` from URL; invalid values become 1. */
export function parsePage(raw: string | undefined): number {
  const n = Number.parseInt(raw ?? "1", 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

export function pageRange(page: number, pageSize = PAGE_SIZE) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { from, to };
}

export function buildPageInfo(
  page: number,
  totalCount: number,
  pageSize = PAGE_SIZE
): PageInfo {
  const totalPages = Math.max(1, Math.ceil(Math.max(0, totalCount) / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const { from, to } = pageRange(safePage, pageSize);
  return {
    page: safePage,
    pageSize,
    totalCount,
    totalPages,
    from,
    to,
  };
}

/** Href for a list page; omits `page` when page === 1. */
export function hrefWithPage(
  pathname: string,
  params: URLSearchParams,
  page: number
): string {
  const next = new URLSearchParams(params.toString());
  if (page <= 1) next.delete("page");
  else next.set("page", String(page));
  const suffix = next.toString();
  return suffix ? `${pathname}?${suffix}` : pathname;
}

/**
 * Senior cutoff (Manila calendar): birthdate on or before today − 60 years.
 * Matches get_dashboard_stats / isSenior() for age ≥ 60.
 */
export function seniorBirthdateCutoffManila(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";
  const year = Number(part("year")) - 60;
  return `${year}-${part("month")}-${part("day")}`;
}
