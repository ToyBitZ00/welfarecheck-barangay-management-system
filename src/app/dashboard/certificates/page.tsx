import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requestCertificate, setStatus } from "./actions";
import { getCurrentRole } from "@/lib/auth/roles";
import { deleteCertificate } from "./actions";

export const CERT_LABELS: Record<string, string> = {
  clearance: "Barangay Clearance",
  indigency: "Certificate of Indigency",
  residency: "Certificate of Residency",
  business_clearance: "Business Clearance",
};

type Person = { first_name: string; last_name: string } | null;

function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: string;
  label: string;
}) {
  return (
    <form action={setStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className="underline">{label}</button>
    </form>
  );
}

export default async function CertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const role = await getCurrentRole();

  const { data: certs } = await supabase
    .from("certificates")
    .select(
      "id, type, purpose, status, created_at, residents(first_name, last_name)"
    )
    .order("created_at", { ascending: false });
  const { data: residents } = await supabase
    .from("residents")
    .select("id, first_name, last_name")
    .order("last_name");

  const input = "rounded border p-2 text-sm";
  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Certificates</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {(role === "admin" || role === "secretary" || role === "clerk") && (
        <form action={requestCertificate} className="mb-6 flex flex-wrap gap-2">
          <select name="resident_id" required defaultValue="" className={input}>
            <option value="" disabled>
              Resident
            </option>
            {residents?.map((r) => (
              <option key={r.id} value={r.id}>
                {r.last_name}, {r.first_name}
              </option>
            ))}
          </select>
          <select name="type" required defaultValue="" className={input}>
            <option value="" disabled>
              Type
            </option>
            {Object.entries(CERT_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <input
            name="purpose"
            placeholder="Purpose"
            className={`${input} w-64`}
          />
          <button className="rounded bg-black px-3 py-2 text-sm text-white">
            Request
          </button>
        </form>
      )}

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2">Resident</th>
            <th className="p-2">Type</th>
            <th className="p-2">Purpose</th>
            <th className="p-2">Status</th>
            <th className="p-2" />
          </tr>
        </thead>
        <tbody>
          {certs?.map((c) => {
            const r = c.residents as unknown as Person;
            return (
              <tr key={c.id} className="border-b">
                <td className="p-2">
                  {r ? `${r.last_name}, ${r.first_name}` : "-"}
                </td>
                <td className="p-2">{CERT_LABELS[c.type]}</td>
                <td className="p-2">{c.purpose}</td>
                <td className="p-2 capitalize">{c.status}</td>
                <td className="flex gap-3 p-2">
                  {c.status === "pending" &&
                    (role === "admin" ||
                      role === "secretary" ||
                      role === "captain") && (
                      <>
                        <StatusButton
                          id={c.id}
                          status="approved"
                          label="Approve"
                        />
                        {(role === "admin" || role === "secretary") && (
                          <StatusButton
                            id={c.id}
                            status="rejected"
                            label="Reject"
                          />
                        )}
                      </>
                    )}
                  {c.status === "approved" &&
                    (role === "admin" || role === "secretary") && (
                      <StatusButton
                        id={c.id}
                        status="released"
                        label="Mark released"
                      />
                    )}
                  {(c.status === "approved" || c.status === "released") && (
                    <Link
                      href={`/dashboard/certificates/${c.id}/print`}
                      className="underline"
                    >
                      Print
                    </Link>
                  )}
                  {(role === "admin" || role === "secretary") && (
                    <form action={deleteCertificate}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="text-red-600 underline">Delete</button>
                    </form>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!certs?.length && (
        <p className="mt-4 text-gray-500">No certificates yet.</p>
      )}
    </div>
  );
}
