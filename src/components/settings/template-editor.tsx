"use client";

import { useState } from "react";
import type { TemplateEditorProps } from "./types";
import { Button, Checkbox, Input, Textarea } from "@/components/ui/primitives";
import {
  certificateParagraphs,
  CERTIFICATE_PLACEHOLDERS,
  findUnknownPlaceholders,
  renderCertificateTemplate,
  type CertificateValues,
} from "@/lib/certificates/templates";
import "./template-settings.css";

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

export default function TemplateEditor({
  certificateTypes,
  saveCertificateType,
}: TemplateEditorProps) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(
      certificateTypes.map((type) => [type.id, type.template_body ?? ""])
    )
  );
  const [titles, setTitles] = useState<Record<string, string>>(
    Object.fromEntries(
      certificateTypes.map((type) => [type.id, type.title?.trim() || type.name])
    )
  );

  return (
    <div className="wc-template-list">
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
            className="wc-template-card"
          >
            <Input type="hidden" name="id" value={type.id} />

            <div className="wc-template-card-head">
              <div>
                <h2 className="wc-template-card-title">{type.name}</h2>
                <p className="wc-template-card-code">{type.code}</p>
              </div>
              <label className="wc-template-active">
                <Checkbox name="is_active" defaultChecked={type.is_active} />
                Active
              </label>
            </div>

            <label className="wc-template-field">
              Certificate title
              <Input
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
                className="wc-field"
              />
            </label>

            <label className="wc-template-field">
              Wording
              <Textarea
                name="template_body"
                required
                maxLength={10000}
                rows={6}
                value={body}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    [type.id]: event.target.value,
                  }))
                }
                className="wc-field"
              />
            </label>

            <p className="wc-template-placeholders">
              <span className="wc-template-placeholders-label">
                Placeholders:
              </span>
              {CERTIFICATE_PLACEHOLDERS.map((placeholder) => (
                <code key={placeholder} className="wc-template-chip">
                  {`{{${placeholder}}}`}
                </code>
              ))}
            </p>

            {unknown.length > 0 ? (
              <p role="alert" className="wc-template-alert">
                Unknown placeholders: {unknown.join(", ")}. Remove them before
                saving.
              </p>
            ) : null}

            <label className="wc-template-field wc-template-fee">
              Fee
              <Input
                name="fee"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={type.fee}
                className="wc-field"
              />
            </label>

            <section
              className="wc-template-preview"
              aria-label={`Live preview for ${type.name}`}
            >
              <h3 className="wc-template-preview-label">Live preview</h3>
              <article className="wc-template-preview-sheet">
                <h4 className="wc-template-preview-title">{title}</h4>
                {preview.map((paragraph, index) => (
                  <p key={index} className="wc-template-preview-body">
                    {paragraph}
                  </p>
                ))}
                <p className="wc-template-preview-note">
                  Fake sample resident — preview only
                </p>
              </article>
            </section>

            <div className="wc-template-actions">
              <Button
                type="submit"
                disabled={unknown.length > 0 || !title.trim() || !body.trim()}
                className="wc-btn wc-btn-primary wc-btn-row"
              >
                Save template
              </Button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
