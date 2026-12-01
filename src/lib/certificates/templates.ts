export const CERTIFICATE_PLACEHOLDERS = [
  "full_name",
  "age",
  "civil_status",
  "purok",
  "address",
  "purpose",
  "day_ordinal",
  "month",
  "year",
  "barangay",
] as const;

export type CertificatePlaceholder =
  (typeof CERTIFICATE_PLACEHOLDERS)[number];
export type CertificateValues = Record<CertificatePlaceholder, string>;

const PLACEHOLDER_SET = new Set<string>(CERTIFICATE_PLACEHOLDERS);

export function findUnknownPlaceholders(template: string) {
  const found = new Set<string>();
  for (const match of template.matchAll(/\{\{([^{}]+)\}\}/g)) {
    const placeholder = match[1];
    if (!PLACEHOLDER_SET.has(placeholder)) found.add(`{{${placeholder}}}`);
  }
  return [...found];
}

export function renderCertificateTemplate(
  template: string,
  values: CertificateValues
) {
  const unknown = findUnknownPlaceholders(template);
  if (unknown.length) {
    throw new Error(`Unknown placeholders: ${unknown.join(", ")}`);
  }

  return template.replace(/\{\{([^{}]+)\}\}/g, (token, name: string) => {
    const placeholder = CERTIFICATE_PLACEHOLDERS.find(
      (candidate) => candidate === name
    );
    return placeholder ? values[placeholder] : token;
  });
}

export function certificateParagraphs(body: string) {
  return body
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
