import OfficialsEditor from "./officials-editor";
import type { OfficialsSettingsViewProps } from "./types";
import { EmptyState, PageHeader } from "@/components/ui/primitives";

export default function OfficialsSettingsView(
  props: OfficialsSettingsViewProps
) {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Officials and signatories"
        titleClassName="mb-2 text-2xl font-semibold"
      />
      <p className="mb-5 text-sm text-gray-600">
        Update official names and status, then configure each certificate&apos;s
        ordered signatory positions.
      </p>
      {props.error ? (
        <p role="alert" className="text-sm text-red-600">
          {props.error}
        </p>
      ) : props.officials.length || props.certificateTypes.length ? (
        <OfficialsEditor {...props} />
      ) : (
        <EmptyState className="text-gray-500">
          No officials or certificate types found.
        </EmptyState>
      )}
    </div>
  );
}
