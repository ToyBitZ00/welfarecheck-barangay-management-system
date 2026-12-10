import Link from "next/link";
import CertificateRequestForm from "./request-form";
import { PageHeader } from "@/components/ui/primitives";
import type { CertificateRequestFormProps } from "./types";

export default function CertificateRequestView(
  props: CertificateRequestFormProps
) {
  return (
    <div className="w-full max-w-full" style={{ color: "var(--ink)" }}>
      <Link href={props.returnTo} className="wc-link-action mb-4">
        Back
      </Link>
      <PageHeader
        title="New Certificate"
        titleClassName="mb-6 font-sans text-3xl font-extrabold leading-none tracking-tight text-[color:var(--ink)] sm:text-4xl"
      />
      {props.error ? (
        <div
          role="alert"
          className="rounded-panel px-4 py-4 text-base shadow-soft"
          style={{
            border: "1px solid color-mix(in srgb, var(--danger) 30%, transparent)",
            background: "var(--danger-soft)",
            color: "var(--danger)",
          }}
        >
          {props.error}
        </div>
      ) : (
        <div className="wc-panel w-full max-w-lg">
          <CertificateRequestForm {...props} />
        </div>
      )}
    </div>
  );
}
