"use client";

import { useState } from "react";
import {
  certificateParagraphs,
  CERTIFICATE_PLACEHOLDERS,
  findUnknownPlaceholders,
  renderCertificateTemplate,
  type CertificateValues,
} from "@/lib/certificates/templates";
import { saveCertificateType } from "./actions";

type CertificateType = {
  id: string;
  code: string;
  name: string;
  title: string | null;
  template_body: string | null;
  fee: number;
  is_active: boolean;
};

const SAMPLE_VALUES: CertificateValues = {
  full_name: "Juan Dela Cruz",
  age: "35",
  civil_status: "married",
  purok: "Purok 2",
  address: "Sample Street, Purok 2",
  purpose: "Educational Assistance",
  day_ordinal: "1st",
  month: "January",
  year: "2026",
  barangay: "Buga",
};

const input = "w-full rounded border p-2 text-sm";

export default function TemplateEditor({
  certificateTypes,
}: {
  certificateTypes: CertificateType[];
}) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(
      certificateTypes.map((type) => [
        type.id,
        type.template_body ?? "",
      ])
    )
  );
  const [titles, setTitles] = useState<Record<string, string>>(
    Object.fromEntries(
      certificateTypes.map((type) => [type.id, type.title?.trim() || type.name])
    )
  );

  return (
    <div className="grid gap-5">
      {certificateTypes.map((type) => {
        const body = values[type.id] ?? "";
        const unknown = findUnknownPlaceholders(body);
        const preview = unknown.length
          ? []
          : certificateParagraphs(
              renderCertificateTemplate(body, SAMPLE_VALUES)
            );
        const title = titles[type.id] ?? type.name;

        return (
          <form
            action={saveCertificateType}
            key={type.id}
            className="grid gap-4 rounded border p-4"
          >
            <input type="hidden" name="id" value={type.id} />
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold">{type.name}</h2>
                <p className="text-xs text-gray-500">{type.code}</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={type.is_active}
                />
                Active
              </label>
            </div>

            <label className="grid gap-1 text-sm">
              Certificate title
              <input
                name="title"
                required
                maxLength={200}
                value={title}
                onChange={(event) =>
                  setTitles((current) => ({
                    ...current,
                    [type.id]: event.target.value,
                  }))
                }
                className={input}
              />
            </label>

            <label className="grid gap-1 text-sm">
              Wording
              <textarea
                name="template_body"
                required
                maxLength={10000}
                rows={5}
                value={body}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    [type.id]: event.target.value,
                  }))
                }
                className={input}
              />
            </label>
            <p className="text-xs text-gray-600">
              Available placeholders:{" "}
              {CERTIFICATE_PLACEHOLDERS.map((placeholder) => (
                <code key={placeholder} className="mr-2">
                  {`{{${placeholder}}}`}
                </code>
              ))}
            </p>
            {unknown.length > 0 && (
              <p role="alert" className="text-sm text-red-700">
                Unknown placeholders: {unknown.join(", ")}. Remove them before
                saving.
              </p>
            )}

            <label className="grid max-w-xs gap-1 text-sm">
              Fee
              <input
                name="fee"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={type.fee}
                className={input}
              />
            </label>

            <section aria-label={`Live preview for ${type.name}`}>
              <h3 className="mb-2 text-sm font-medium">Live preview</h3>
              <article className="rounded bg-gray-50 p-4 text-sm">
                <h4 className="mb-3 text-center font-bold">{title}</h4>
                {preview.map((paragraph, index) => (
                  <p key={index} className="mb-3 whitespace-pre-wrap">
                    {paragraph}
                  </p>
                ))}
                <p className="mt-4 text-xs text-gray-500">
                  Fake sample resident — preview only
                </p>
              </article>
            </section>

            <button
              disabled={unknown.length > 0 || !title.trim() || !body.trim()}
              className="w-fit rounded bg-black px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save template
            </button>
          </form>
        );
      })}
    </div>
  );
}
