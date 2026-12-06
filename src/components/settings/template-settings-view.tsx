import TemplateEditor from "./template-editor";
import type { CertificateTemplatesViewProps } from "./types";
import { PageHeader, EmptyState } from "@/components/ui/primitives";

export default function TemplateSettingsView(
  props: CertificateTemplatesViewProps
) {
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader
            title="Certificate templates"
            titleClassName="wc-page-title"
          />
          <p className="wc-page-subtitle">
            Edit titles, wording, fees, and active types. Text is escaped when
            printed; blank lines separate paragraphs.
          </p>
        </div>
      </div>
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : props.certificateTypes.length ? (
        <TemplateEditor {...props} />
      ) : (
        <EmptyState className="wc-dash-empty-panel">
          No certificate types found.
        </EmptyState>
      )}
    </div>
  );
}
