import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TransferListView from "@/components/transfers/transfer-list-view";
import type {
  EndorsementSnapshot,
  TransferDirection,
  TransferRow,
  TransferStatus,
} from "@/components/transfers/types";

const directions = ["out", "in"] as const;
const statuses = ["pending", "endorsed", "accepted", "cancelled"] as const;

export default async function TransfersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    direction?: string;
    status?: string;
  }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { q, direction, status } = await searchParams;
  const query = (q ?? "").trim();
  const validDirection = directions.includes(
    direction as (typeof directions)[number]
  )
    ? (direction as TransferDirection)
    : "";
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? (status as TransferStatus)
    : "";

  const supabase = await createClient();
  let transfersQuery = supabase
    .from("resident_transfers")
    .select(
      "id, direction, status, resident_id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, from_barangay, from_municipality, from_province, to_barangay, to_municipality, to_province, notes, endorsement_snapshot, created_at, created_by_name, endorsed_at, endorsed_by_name, accepted_at, accepted_by_name, cancelled_at, cancelled_by_name"
    )
    .order("created_at", { ascending: false });

  if (validDirection) {
    transfersQuery = transfersQuery.eq("direction", validDirection);
  }
  if (validStatus) {
    transfersQuery = transfersQuery.eq("status", validStatus);
  }
  if (query) {
    const term = query.replace(/[,()%]/g, "").trim();
    if (term) {
      transfersQuery = transfersQuery.or(
        `first_name.ilike.%${term}%,middle_name.ilike.%${term}%,last_name.ilike.%${term}%,from_barangay.ilike.%${term}%,to_barangay.ilike.%${term}%`
      );
    }
  }

  const { data } = await transfersQuery;
  const transfers = (data ?? []).map(
    (row): TransferRow => ({
      ...row,
      direction: row.direction as TransferDirection,
      status: row.status as TransferStatus,
      endorsement_snapshot: (row.endorsement_snapshot ??
        null) as EndorsementSnapshot | null,
    })
  );

  return (
    <TransferListView
      transfers={transfers}
      role={role}
      query={query}
      direction={validDirection}
      status={validStatus}
    />
  );
}
