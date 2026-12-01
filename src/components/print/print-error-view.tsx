import type { PrintErrorViewProps } from "./types";

export default function PrintErrorView({ error }: PrintErrorViewProps) {
  return (
    <p role="alert" className="text-sm text-red-600">
      {error}
    </p>
  );
}
