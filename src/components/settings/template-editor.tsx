"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import type { TemplateEditorProps } from "./types";
import { Button, Checkbox, Input } from "@/components/ui/primitives";
import {
  certificateParagraphs,
  CERTIFICATE_PLACEHOLDERS,
  findUnknownPlaceholders,
  renderCertificateTemplate,
  type CertificatePlaceholder,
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

const SAMPLE_HEADER = {
  province: "Bulacan",
  municipality: "San Miguel",
  barangay: "Buga",
  signatoryName: "JUAN DELA CRUZ",
  signatoryPosition: "Punong Barangay",
} as const;

const PLACEHOLDER_LABELS: Record<CertificatePlaceholder, string> = {
  full_name: "Full name",
  age: "Age",
  civil_status: "Civil status",
  purok: "Purok",
  address: "Address",
  purpose: "Purpose",
  day_ordinal: "Day",
  month: "Month",
  year: "Year",
  barangay: "Barangay",
};

function tokenFor(placeholder: CertificatePlaceholder) {
  return `{{${placeholder}}}`;
}

function isKnownPlaceholder(name: string): name is CertificatePlaceholder {
  return CERTIFICATE_PLACEHOLDERS.includes(name as CertificatePlaceholder);
}

function createTokenElement(name: string) {
  const mark = document.createElement("span");
  mark.dataset.token = name;
  mark.contentEditable = "false";
  mark.className = isKnownPlaceholder(name)
    ? "wc-template-token wc-template-token-known"
    : "wc-template-token wc-template-token-unknown";
  mark.textContent = isKnownPlaceholder(name)
    ? PLACEHOLDER_LABELS[name]
    : `{{${name}}}`;
  return mark;
}

function serializeWording(root: HTMLElement): string {
  let result = "";

  root.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      result += node.textContent ?? "";
      return;
    }

    if (!(node instanceof HTMLElement)) return;

    if (node.dataset.token) {
      result += `{{${node.dataset.token}}}`;
      return;
    }

    if (node.tagName === "BR") {
      result += "\n";
      return;
    }

    if (node.tagName === "DIV" || node.tagName === "P") {
      if (result.length > 0 && !result.endsWith("\n")) result += "\n";
      result += serializeWording(node);
      if (!result.endsWith("\n")) result += "\n";
      return;
    }

    result += serializeWording(node);
  });

  return result.replace(/\u00a0/g, " ").replace(/\n$/, "");
}

function fillEditor(root: HTMLElement, value: string) {
  root.replaceChildren();

  if (!value) {
    root.appendChild(document.createTextNode(""));
    return;
  }

  const pattern = /\{\{([^{}]+)\}\}/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(value)) !== null) {
    if (match.index > lastIndex) {
      root.appendChild(
        document.createTextNode(value.slice(lastIndex, match.index))
      );
    }
    root.appendChild(createTokenElement(match[1]));
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < value.length) {
    root.appendChild(document.createTextNode(value.slice(lastIndex)));
  }
}

function placeCaretAfter(node: Node) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.setStartAfter(node);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

function insertTokenAtSelection(
  editor: HTMLElement,
  placeholder: CertificatePlaceholder
) {
  editor.focus();
  const selection = window.getSelection();
  if (!selection) return;

  let range: Range;
  if (selection.rangeCount > 0 && editor.contains(selection.anchorNode)) {
    range = selection.getRangeAt(0);
  } else {
    range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
  }

  range.deleteContents();
  const token = createTokenElement(placeholder);
  range.insertNode(token);

  const spacer = document.createTextNode("\u00a0");
  token.after(spacer);
  placeCaretAfter(spacer);
}

function CertificatePreview({
  title,
  paragraphs,
  hasError,
}: {
  title: string;
  paragraphs: string[];
  hasError: boolean;
}) {
  return (
    <section
      className="wc-template-preview"
      aria-label={`Live preview for ${title}`}
    >
      <h3 className="wc-template-preview-label">Live preview</h3>
      <article className="wc-template-preview-sheet">
        <header className="wc-template-preview-letterhead">
          <p>Republic of the Philippines</p>
          <p>Province of {SAMPLE_HEADER.province}</p>
          <p>Municipality of {SAMPLE_HEADER.municipality}</p>
          <p className="wc-template-preview-barangay">
            Barangay {SAMPLE_HEADER.barangay}
          </p>
          <h4 className="wc-template-preview-title">{title}</h4>
        </header>

        {hasError ? (
          <p className="wc-template-preview-empty">
            Fix unknown fields to see the certificate preview.
          </p>
        ) : (
          <section className="wc-template-preview-body-block">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="wc-template-preview-body">
                {paragraph}
              </p>
            ))}
          </section>
        )}

        <section className="wc-template-preview-signatory" aria-hidden>
          <p className="wc-template-preview-signatory-name">
            {SAMPLE_HEADER.signatoryName}
          </p>
          <div className="wc-template-preview-signatory-line">
            {SAMPLE_HEADER.signatoryPosition}
          </div>
        </section>

        <p className="wc-template-preview-note">
          Fake sample resident — preview only
        </p>
      </article>
    </section>
  );
}

function WordingField({
  fieldId,
  value,
  onChange,
}: {
  fieldId: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const skipSync = useRef(false);
  const labelId = `${fieldId}-label`;

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || skipSync.current) {
      skipSync.current = false;
      return;
    }
    if (serializeWording(editor) === value) return;
    fillEditor(editor, value);
  }, [value]);

  function commitFromEditor() {
    const editor = editorRef.current;
    if (!editor) return;
    skipSync.current = true;
    onChange(serializeWording(editor).slice(0, 10000));
  }

  function handleInput() {
    commitFromEditor();
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();

    const fragment = document.createDocumentFragment();
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    lines.forEach((line, index) => {
      const pattern = /\{\{([^{}]+)\}\}/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(line)) !== null) {
        if (match.index > lastIndex) {
          fragment.appendChild(
            document.createTextNode(line.slice(lastIndex, match.index))
          );
        }
        fragment.appendChild(createTokenElement(match[1]));
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex < line.length) {
        fragment.appendChild(document.createTextNode(line.slice(lastIndex)));
      }
      if (index < lines.length - 1) {
        fragment.appendChild(document.createElement("br"));
      }
    });

    const last = fragment.lastChild;
    range.insertNode(fragment);
    if (last) placeCaretAfter(last);
    commitFromEditor();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    range.deleteContents();
    const br = document.createElement("br");
    range.insertNode(br);
    placeCaretAfter(br);
    commitFromEditor();
  }

  function insertField(placeholder: CertificatePlaceholder) {
    const editor = editorRef.current;
    if (!editor) return;
    insertTokenAtSelection(editor, placeholder);
    commitFromEditor();
  }

  return (
    <div className="wc-template-field">
      <span id={labelId}>Wording</span>
      <p className="wc-template-wording-hint">
        Click a field to insert it. Green labels are filled with resident details
        when the certificate is printed.
      </p>

      <div
        className="wc-template-inserts"
        role="group"
        aria-label="Insert field"
      >
        <span className="wc-template-inserts-label">Insert field</span>
        {CERTIFICATE_PLACEHOLDERS.map((placeholder) => (
          <button
            key={placeholder}
            type="button"
            className="wc-template-chip"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => insertField(placeholder)}
          >
            {PLACEHOLDER_LABELS[placeholder]}
          </button>
        ))}
      </div>

      <div
        ref={editorRef}
        id={fieldId}
        role="textbox"
        aria-multiline="true"
        aria-labelledby={labelId}
        contentEditable
        suppressContentEditableWarning
        className="wc-field wc-template-wording-editor"
        onInput={handleInput}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onBlur={commitFromEditor}
      />

      <input type="hidden" name="template_body" value={value} />
    </div>
  );
}

function formatUnknownFields(unknown: string[]) {
  return unknown
    .map((token) => {
      const name = token.replace(/^\{\{|\}\}$/g, "");
      return isKnownPlaceholder(name) ? PLACEHOLDER_LABELS[name] : token;
    })
    .join(", ");
}

function TemplateCard({
  type,
  body,
  title,
  onBodyChange,
  onTitleChange,
  saveCertificateType,
}: {
  type: TemplateEditorProps["certificateTypes"][number];
  body: string;
  title: string;
  onBodyChange: (next: string) => void;
  onTitleChange: (next: string) => void;
  saveCertificateType: TemplateEditorProps["saveCertificateType"];
}) {
  const unknown = findUnknownPlaceholders(body);
  const preview =
    unknown.length === 0
      ? certificateParagraphs(renderCertificateTemplate(body, SAMPLE_VALUES))
      : [];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (unknown.length > 0 || !title.trim() || !body.trim()) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={saveCertificateType}
      className="wc-template-card"
      onSubmit={handleSubmit}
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
          onChange={(event) => onTitleChange(event.target.value)}
          className="wc-field"
        />
      </label>

      <WordingField
        fieldId={`wording-${type.id}`}
        value={body}
        onChange={onBodyChange}
      />

      {unknown.length > 0 ? (
        <p role="alert" className="wc-template-alert">
          Unknown fields: {formatUnknownFields(unknown)}. Remove them before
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

      <CertificatePreview
        title={title}
        paragraphs={preview}
        hasError={unknown.length > 0}
      />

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
}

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
      {certificateTypes.map((type) => (
        <TemplateCard
          key={type.id}
          type={type}
          body={values[type.id] ?? ""}
          title={titles[type.id] ?? type.name}
          onBodyChange={(next) =>
            setValues((current) => ({ ...current, [type.id]: next }))
          }
          onTitleChange={(next) =>
            setTitles((current) => ({ ...current, [type.id]: next }))
          }
          saveCertificateType={saveCertificateType}
        />
      ))}
    </div>
  );
}
