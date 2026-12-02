import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TransferDetailView from "@/components/transfers/transfer-detail-view";
import type {
  EndorsementSnapshot,
  TransferDirection,
  TransferStatus,
} from "@/components/transfers/types";
import {
  acceptTransfer,
  cancelTransfer,
  endorseTransfer,
} from "../actions";

export default async function TransferDetailPage({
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
      <p className="text-sm text-red-600">Unable to load this transfer.</p>
    );
  }
  if (!data) notFound();

  return (
    <TransferDetailView
      transfer={{
        ...data,
        direction: data.direction as TransferDirection,
        status: data.status as TransferStatus,
        endorsement_snapshot: (data.endorsement_snapshot ??
          null) as EndorsementSnapshot | null,
      }}
      role={role}
      actions={{
        endorse: endorseTransfer.bind(null, id),
        accept: acceptTransfer.bind(null, id),
        cancel: cancelTransfer.bind(null, id),
      }}
    />
  );
}
