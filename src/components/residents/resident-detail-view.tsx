import Link from "next/link";
import { PageHeader } from "@/components/ui/primitives";
import type { ResidentDetailViewProps } from "./types";

export default function ResidentDetailView({
  resident,
  canCreateCertificate,
  canManageTransfers = false,
  openTransferId = null,
  error,
}: ResidentDetailViewProps) {
  if (error || !resident) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error ?? "Resident could not be loaded."}
      </p>
    );
  }

  const fullName = [
    resident.first_name,
    resident.middle_name,
    resident.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  const transferHref = openTransferId
    ? `/dashboard/transfers/${openTransferId}`
    : `/dashboard/transfers/new/out?residentId=${resident.id}`;

  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard/residents"
        className="mb-4 inline-block text-sm underline"
      >
        Back to residents
      </Link>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PageHeader
          title={fullName}
          titleClassName="text-2xl font-semibold"
        />
        <div className="flex flex-wrap gap-4">
          {canCreateCertificate && !resident.archived_at && (
            <Link
              href={`/dashboard/certificates/new?residentId=${resident.id}&returnTo=${encodeURIComponent(`/dashboard/residents/${resident.id}`)}`}
              className="rounded-control bg-action px-3 py-2 text-sm text-white"
            >
              New Certificate
            </Link>
          )}
          {canManageTransfers &&
            !resident.archived_at &&
            (resident.status === "active" || openTransferId) && (
              <Link
                href={transferHref}
                className="rounded-control border px-3 py-2 text-sm"
              >
                {openTransferId ? "Open transfer" : "Create transfer out"}
              </Link>
            )}
          {canCreateCertificate && (
            <Link
              href={`/dashboard/residents/${resident.id}/edit`}
              className="py-2 text-sm underline"
            >
              Edit resident
            </Link>
          )}
        </div>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-gray-500">Status</dt>
          <dd className="capitalize">
            {resident.status?.replaceAll("_", " ") || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Birthdate</dt>
          <dd>{resident.birthdate}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Sex</dt>
          <dd>{resident.sex || "—"}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Civil status</dt>
          <dd>{resident.civil_status || "—"}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Purok</dt>
          <dd>{resident.purok || "—"}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Address</dt>
          <dd>{resident.households?.[0]?.address || "—"}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Contact</dt>
          <dd>{resident.contact_no || "—"}</dd>
        </div>
      </dl>
    </div>
  );
}
