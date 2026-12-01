import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

export default async function ResidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: resident, error }, role] = await Promise.all([
    supabase
      .from("residents")
      .select(
        "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, contact_no, status, archived_at, households(address)"
      )
      .eq("id", id)
      .maybeSingle(),
    getCurrentRole(),
  ]);
  if (error) throw new Error(error.message);
  if (!resident) notFound();

  const canCreateCertificate =
    !!role && ["admin", "secretary", "clerk"].includes(role);
  const fullName = [resident.first_name, resident.middle_name, resident.last_name]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard/residents"
        className="mb-4 inline-block text-sm underline"
      >
        Back to residents
      </Link>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{fullName}</h1>
        <div className="flex gap-4">
          {canCreateCertificate && !resident.archived_at && (
            <Link
              href={`/dashboard/certificates/new?residentId=${resident.id}&returnTo=${encodeURIComponent(`/dashboard/residents/${resident.id}`)}`}
              className="rounded bg-black px-3 py-2 text-sm text-white"
            >
              New Certificate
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
