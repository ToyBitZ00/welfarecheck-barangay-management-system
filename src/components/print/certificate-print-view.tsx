import Link from "next/link";
import { Button, Input } from "@/components/ui/primitives";
import { certificateParagraphs } from "@/lib/certificates/templates";
import PrintButton from "./print-button";
import type { CertificatePrintViewProps } from "./types";

export default function CertificatePrintView({
  id,
  pageSize,
  header,
  title,
  body,
  signatories,
  requiresAppearance,
  canEditHeader,
  settings,
  saveError,
  saveHeader,
  recordPrint,
}: CertificatePrintViewProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <style>{`@page { size: ${pageSize}; margin: 0.6in; }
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
          <form action={saveHeader} className="mt-3 grid grid-cols-2 gap-2">
            <Input
              name="barangay"
              defaultValue={settings?.barangay ?? ""}
              placeholder="Barangay name"
              required
              className="w-full rounded-control border p-control text-sm"
            />
            <Input
              name="municipality"
              defaultValue={settings?.municipality ?? ""}
              placeholder="Municipality / City"
              required
              className="w-full rounded-control border p-control text-sm"
            />
            <Input
              name="province"
              defaultValue={settings?.province ?? ""}
              placeholder="Province"
              required
              className="w-full rounded-control border p-control text-sm"
            />
            <Input
              name="punong_barangay"
              defaultValue={settings?.punong_barangay ?? ""}
              placeholder="Punong Barangay"
              className="w-full rounded-control border p-control text-sm"
            />
            <Button className="col-span-2 rounded-control bg-action p-control text-sm text-white">
              Save header
            </Button>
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
            <div
              key={`${signatory.position}-${index}`}
              className="w-64 text-center"
            >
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
          <PrintButton certificateId={id} recordPrint={recordPrint} />
        </div>
      </article>
    </div>
  );
}
