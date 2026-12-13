import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TransferListView from "@/components/transfers/transfer-list-view";
import type {
  TransferDirection,
  TransferListRow,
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
      "id, direction, status, first_name, middle_name, last_name, from_barangay, to_barangay, created_at"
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
    (row): TransferListRow => ({
      id: row.id,
      direction: row.direction as TransferDirection,
      status: row.status as TransferStatus,
      first_name: row.first_name,
      middle_name: row.middle_name,
      last_name: row.last_name,
      from_barangay: row.from_barangay,
      to_barangay: row.to_barangay,
      created_at: row.created_at,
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
