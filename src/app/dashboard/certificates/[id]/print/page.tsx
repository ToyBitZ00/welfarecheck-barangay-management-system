import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import {
  renderCertificateTemplate,
  type CertificateValues,
} from "@/lib/certificates/templates";
import { recordPrint, saveHeader } from "./actions";
import CertificatePrintView from "@/components/print/certificate-print-view";
import PrintErrorView from "@/components/print/print-error-view";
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
  const [
    { data: certificate, error: certificateError },
    { data: settings, error: settingsError },
  ] = await Promise.all([
    supabase
      .from("certificates")
      .select(
        "purpose, status, issued_at, snapshot, type_id, certificate_types(code, name, template_body, requires_appearance)"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("barangay_settings")
      .select("barangay, municipality, province, punong_barangay")
      .eq("id", 1)
      .maybeSingle(),
  ]);
  if (certificateError) {
    return <PrintErrorView error={certificateError.message} />;
  }
  if (settingsError) return <PrintErrorView error={settingsError.message} />;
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
  return (
    <CertificatePrintView
      id={id}
      pageSize={SHORT_BOND_PAGE_SIZE}
      header={header}
      title={title}
      body={body}
      signatories={signatories}
      requiresAppearance={requiresAppearance}
      canEditHeader={canEditHeader}
      settings={settings}
      saveError={saveError}
      saveHeader={saveHeader.bind(null, id)}
      recordPrint={recordPrint}
    />
  );
}
