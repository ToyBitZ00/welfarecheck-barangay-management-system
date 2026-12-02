import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TransferPrintView from "@/components/transfers/transfer-print-view";
import type {
  EndorsementSnapshot,
  TransferDirection,
  TransferStatus,
} from "@/components/transfers/types";

function isSnapshot(value: unknown): value is EndorsementSnapshot {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export default async function TransferPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resident_transfers")
    .select(
      "id, direction, status, resident_id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, from_barangay, from_municipality, from_province, to_barangay, to_municipality, to_province, notes, endorsement_snapshot, created_at, created_by_name, endorsed_at, endorsed_by_name, accepted_at, accepted_by_name, cancelled_at, cancelled_by_name"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <p className="text-sm text-red-600">Unable to load this endorsement.</p>
    );
  }
  if (!data) notFound();

  if (
    data.direction !== "out" ||
    !["endorsed", "accepted"].includes(data.status) ||
    !isSnapshot(data.endorsement_snapshot)
  ) {
    return (
      <p className="text-sm text-red-600">
        Endorsement print is only available for endorsed or accepted transfer-out
        records with a stored snapshot.
      </p>
    );
  }

  return (
    <TransferPrintView
      transfer={{
        ...data,
        direction: data.direction as TransferDirection,
        status: data.status as TransferStatus,
        endorsement_snapshot: data.endorsement_snapshot,
      }}
      snapshot={data.endorsement_snapshot}
    />
  );
}
