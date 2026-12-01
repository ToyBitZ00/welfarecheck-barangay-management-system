import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import {
  certificateParagraphs,
  renderCertificateTemplate,
  type CertificateValues,
} from "@/lib/certificates/templates";
import PrintButton from "./print-button";
import { saveHeader } from "./actions";
import { SHORT_BOND_PAGE_SIZE } from "../../indigency-template";

type SnapshotHeader = {
  barangay: string;
  municipality: string;
  province: string;
};

type Signatory = { name: string; position: string };
type LegacySnapshot = Record<string, unknown>;

type CurrentCertificateType = {
  code: string;
  name: string;
  template_body: string | null;
  requires_appearance: boolean;
};

function isRecord(value: unknown): value is LegacySnapshot {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isHeader(value: unknown): value is SnapshotHeader {
  if (!isRecord(value)) return false;
  return (
    typeof value.barangay === "string" &&
    typeof value.municipality === "string" &&
    typeof value.province === "string"
  );
}

function isSignatory(value: unknown): value is Signatory {
  if (!isRecord(value)) return false;
  return typeof value.name === "string" && typeof value.position === "string";
}

function ordinal(day: number) {
  const lastTwoDigits = day % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) return `${day}th`;
  return `${day}${["th", "st", "nd", "rd"][day % 10] ?? "th"}`;
}

function issuedDateParts(value: string) {
  const parts = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(new Date(value));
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
    .select(
      "purpose, status, issued_at, snapshot, type_id, certificate_types(code, name, template_body, requires_appearance)"
    )
    .eq("id", id)
    .maybeSingle();
  if (certificateError) throw new Error(certificateError.message);
  if (
    !certificate ||
    !["issued", "released"].includes(certificate.status) ||
    !certificate.issued_at ||
    !isRecord(certificate.snapshot)
  ) {
    notFound();
  }

  const snapshot = certificate.snapshot;
  const relationType = Array.isArray(certificate.certificate_types)
    ? certificate.certificate_types[0]
    : certificate.certificate_types;
  if (!relationType) notFound();
  const type = relationType as CurrentCertificateType;

  const { data: settings, error: settingsError } = await supabase
    .from("barangay_settings")
    .select("barangay, municipality, province, punong_barangay")
    .eq("id", 1)
    .maybeSingle();
  if (settingsError) throw new Error(settingsError.message);

  const header = isHeader(snapshot.header)
    ? snapshot.header
    : {
        barangay:
          typeof snapshot.barangay === "string" ? snapshot.barangay : "Buga",
        municipality:
          typeof snapshot.municipality === "string"
            ? snapshot.municipality
            : "________",
        province:
          typeof snapshot.province === "string" ? snapshot.province : "________",
      };
  const issuedAt =
    typeof snapshot.issued_at === "string"
      ? snapshot.issued_at
      : certificate.issued_at;
  const dateParts = issuedDateParts(issuedAt);
  const purpose =
    typeof snapshot.purpose === "string"
      ? snapshot.purpose
      : certificate.purpose ?? "";

  let body = typeof snapshot.body === "string" ? snapshot.body : "";
  if (!body) {
    if (!type.template_body) {
      throw new Error("This older certificate has no saved wording or current template.");
    }
    const values: CertificateValues = {
      full_name:
        typeof snapshot.full_name === "string" ? snapshot.full_name : "",
      age:
        typeof snapshot.age === "number" || typeof snapshot.age === "string"
          ? String(snapshot.age)
          : "",
      civil_status:
        typeof snapshot.civil_status === "string" ? snapshot.civil_status : "",
      purok: typeof snapshot.purok === "string" ? snapshot.purok : "",
      address: typeof snapshot.address === "string" ? snapshot.address : "",
      purpose,
      day_ordinal: dateParts.day,
      month: dateParts.month,
      year: dateParts.year,
      barangay: header.barangay,
    };
    body = renderCertificateTemplate(type.template_body, values);
  }

  const title =
    typeof snapshot.title === "string"
      ? snapshot.title
      : type.name;
  const savedSignatories = Array.isArray(snapshot.signatories)
    ? snapshot.signatories.filter(isSignatory)
    : null;
  const signatories = savedSignatories ?? [];

  const requiresAppearance =
    typeof snapshot.requires_appearance === "boolean"
      ? snapshot.requires_appearance
      : type.requires_appearance;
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
            Header changes apply to certificates issued in the future.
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
          <p>Province of {header.province}</p>
          <p>Municipality of {header.municipality}</p>
          <p className="font-semibold">Barangay {header.barangay}</p>
          <h1 className="mt-8 text-xl font-bold underline">{title}</h1>
        </header>

        <section className="leading-8">
          {certificateParagraphs(body).map((paragraph, index) => (
            <p key={index} className="mb-5 indent-10 whitespace-pre-wrap">
              {paragraph}
            </p>
          ))}
        </section>

        {requiresAppearance && (
          <section className="mt-12 flex items-end justify-between gap-8">
            <div className="grid justify-items-center gap-2">
              <div className="h-24 w-24 border border-black" />
              <p className="text-sm">Right thumbmark</p>
            </div>
            <div className="w-64 border-t border-black pt-1 text-center text-sm">
              Resident&apos;s signature
            </div>
          </section>
        )}

        <section className="mt-16 flex flex-wrap justify-end gap-x-10 gap-y-8">
          {signatories.map((signatory, index) => (
            <div key={`${signatory.position}-${index}`} className="w-64 text-center">
              <p className="mb-12 font-semibold">
                {signatory.name.toUpperCase()}
              </p>
              <div className="border-t border-black pt-1">
                {signatory.position}
              </div>
            </div>
          ))}
        </section>

        <div className="mt-10 print:hidden">
          <PrintButton certificateId={id} />
        </div>
      </article>
    </div>
  );
}
