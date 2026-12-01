import TemplateEditor from "./template-editor";
import type { CertificateTemplatesViewProps } from "./types";
import { PageHeader } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/primitives";

export default function TemplateSettingsView(
  props: CertificateTemplatesViewProps
) {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Certificate templates"
        titleClassName="mb-2 text-2xl font-semibold"
      />
      <p className="mb-5 text-sm text-gray-600">
        Edit titles, wording, fees, and active types. Text is escaped when
        printed; blank lines separate paragraphs.
      </p>
      {props.error ? (
        <p role="alert" className="text-sm text-red-600">
          {props.error}
        </p>
      ) : props.certificateTypes.length ? (
        <TemplateEditor {...props} />
      ) : (
        <EmptyState className="text-gray-500">
          No certificate types found.
        </EmptyState>
      )}
    </div>
  );
}
