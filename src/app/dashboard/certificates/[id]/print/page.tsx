import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import PrintButton from "./print-button";
import { saveHeader } from "./actions";
import {
  INDIGENCY_CERTIFICATE_TEMPLATE,
  SHORT_BOND_PAGE_SIZE,
} from "../../indigency-template";

type CertificateSnapshot = {
  full_name: string;
  age: number;
  civil_status: string;
  purok: string;
  address: string;
};

function isCertificateSnapshot(value: unknown): value is CertificateSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as Record<string, unknown>;
  return (
    typeof snapshot.full_name === "string" &&
    typeof snapshot.age === "number" &&
    typeof snapshot.civil_status === "string" &&
    typeof snapshot.purok === "string" &&
    typeof snapshot.address === "string"
  );
}

function ordinal(day: number) {
  const lastTwoDigits = day % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) return `${day}th`;

  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function issuedDateParts(value: string) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return {
    day: ordinal(Number(part("day"))),
    month: part("month"),
    year: part("year"),
  };
}

export default async function PrintPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error: saveError }, supabase, role] = await Promise.all([
    params,
    searchParams,
    createClient(),
    getCurrentRole(),
  ]);
  const { data: certificate, error: certificateError } = await supabase
    .from("certificates")
    .select("type, purpose, status, issued_at, snapshot, certificate_types(code)")
    .eq("id", id)
    .maybeSingle();
  if (certificateError) throw new Error(certificateError.message);
  if (
    !certificate ||
    !["issued", "released"].includes(certificate.status) ||
    !certificate.issued_at ||
    !isCertificateSnapshot(certificate.snapshot) ||
    (certificate.certificate_types?.[0]?.code ?? certificate.type) !==
      "indigency"
  ) {
    notFound();
  }

  const { data: settings, error: settingsError } = await supabase
    .from("barangay_settings")
    .select("barangay, municipality, province, punong_barangay")
    .eq("id", 1)
    .maybeSingle();
  if (settingsError) throw new Error(settingsError.message);

  const barangay = settings?.barangay || "Buga";
  const barangayLabel = `Barangay ${barangay}`;
  const municipality = settings?.municipality || "________";
  const province = settings?.province || "________";
  const signatory = settings?.punong_barangay?.trim();
  const dateParts = issuedDateParts(certificate.issued_at);
  const snapshot = certificate.snapshot;
  const substitutions: Record<string, string> = {
    "{FULL NAME}": snapshot.full_name.toUpperCase(),
    "{age}": String(snapshot.age),
    "{civil status}": snapshot.civil_status || "civil status not recorded",
    "{purok}": snapshot.purok || "an unspecified purok",
    "{purpose}": certificate.purpose || "unspecified",
    "{day}": dateParts.day,
    "{month}": dateParts.month,
    "{year}": dateParts.year,
  };
  const certificateText = Object.entries(substitutions).reduce(
    (text, [token, value]) => text.replace(token, value),
    INDIGENCY_CERTIFICATE_TEMPLATE
  );
  const canEditHeader = role === "admin" || role === "secretary";
  const input = "w-full rounded border p-2 text-sm";

  return (
    <div className="mx-auto max-w-3xl">
      <style>{`@page { size: ${SHORT_BOND_PAGE_SIZE}; margin: 0.6in; }
        @media print {
          button, nav { display: none !important; }
          .certificate-sheet { box-shadow: none !important; margin: 0 !important; max-width: none !important; }
        }`}</style>
      <Link
        href="/dashboard/certificates"
        className="mb-4 inline-block text-sm underline print:hidden"
      >
        Back to certificate log
      </Link>
      {canEditHeader && (
        <details
          open={!settings?.barangay || !!saveError}
          className="mb-6 rounded border p-4 print:hidden"
        >
          <summary className="cursor-pointer text-sm font-medium">
            Edit certificate header
          </summary>
          <p className="mt-2 text-xs text-gray-500">
            Applies to all certificates.
          </p>
          {saveError && (
            <p className="mt-2 text-sm text-red-600">{saveError}</p>
          )}
          <form
            action={saveHeader.bind(null, id)}
            className="mt-3 grid grid-cols-2 gap-2"
          >
            <input
              name="barangay"
              defaultValue={settings?.barangay ?? ""}
              placeholder="Barangay name"
              required
              className={input}
            />
            <input
              name="municipality"
              defaultValue={settings?.municipality ?? ""}
              placeholder="Municipality / City"
              required
              className={input}
            />
            <input
              name="province"
              defaultValue={settings?.province ?? ""}
              placeholder="Province"
              required
              className={input}
            />
            <input
              name="punong_barangay"
              defaultValue={settings?.punong_barangay ?? ""}
              placeholder="Punong Barangay"
              className={input}
            />
            <button className="col-span-2 rounded bg-black p-2 text-sm text-white">
              Save header
            </button>
          </form>
        </details>
      )}

      <article className="certificate-sheet mx-auto min-h-[9.8in] max-w-[7.3in] bg-white p-10 text-black">
        <header className="mb-12 text-center">
          <p>Republic of the Philippines</p>
          <p>Province of {province}</p>
          <p>Municipality of {municipality}</p>
          <p className="font-semibold">{barangayLabel}</p>
          <h1 className="mt-8 text-xl font-bold underline">
            CERTIFICATE OF INDIGENCY
          </h1>
        </header>

        <p className="indent-10 leading-8">{certificateText}</p>

        <div className="ml-auto mt-24 w-64 text-center">
          <p className="mb-12 font-semibold">{signatory?.toUpperCase() || ""}</p>
          <div className="border-t border-black pt-1">Punong Barangay</div>
        </div>
        <div className="mt-10 print:hidden">
          <PrintButton certificateId={id} />
        </div>
      </article>
    </div>
  );
}
