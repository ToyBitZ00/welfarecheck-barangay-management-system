import Link from "next/link";
import CertificateRequestForm from "./request-form";
import { PageHeader } from "@/components/ui/primitives";
import type { CertificateRequestFormProps } from "./types";

export default function CertificateRequestView(
  props: CertificateRequestFormProps
) {
  return (
    <div>
      <Link href={props.returnTo} className="mb-4 inline-block text-sm underline">
        Back
      </Link>
      <PageHeader
        title="New Certificate"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      {props.error ? (
        <p role="alert" className="text-sm text-red-600">
          {props.error}
        </p>
      ) : (
        <CertificateRequestForm {...props} />
      )}
    </div>
  );
}
