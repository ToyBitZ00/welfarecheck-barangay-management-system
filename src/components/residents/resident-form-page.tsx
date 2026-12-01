import ResidentForm from "./resident-form";
import { PageHeader } from "@/components/ui/primitives";
import type { ResidentFormPageProps } from "./types";

export default function ResidentFormPage({
  title,
  action,
  households,
  resident,
  error,
}: ResidentFormPageProps) {
  return (
    <div className="max-w-md">
      <PageHeader title={title} titleClassName="mb-4 text-2xl font-semibold" />
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : (
        <ResidentForm
          action={action}
          households={households}
          resident={resident}
        />
      )}
    </div>
  );
}
