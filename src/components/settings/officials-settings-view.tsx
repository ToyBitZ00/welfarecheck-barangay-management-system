import OfficialsEditor from "./officials-editor";
import type { OfficialsSettingsViewProps } from "./types";
import { EmptyState, PageHeader } from "@/components/ui/primitives";

export default function OfficialsSettingsView(
  props: OfficialsSettingsViewProps
) {
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader
            title="Officials and signatories"
            titleClassName="wc-page-title"
          />
          <p className="wc-page-subtitle">
            Update official names and status, then configure each
            certificate&apos;s ordered signatory positions.
          </p>
        </div>
      </div>
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : props.officials.length || props.certificateTypes.length ? (
        <OfficialsEditor {...props} />
      ) : (
        <EmptyState className="wc-dash-empty-panel">
          No officials or certificate types found.
        </EmptyState>
      )}
    </div>
  );
}
