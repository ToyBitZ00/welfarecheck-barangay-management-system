import type { ReactNode } from "react";

export type CertificateLogRow = {
  id: string;
  type: string | null;
  type_id: string;
  purpose: string | null;
  status: string;
  created_at: string;
  issued_at: string | null;
  issued_by_name: string | null;
  appearance_verified_at: string | null;
  print_count: number | null;
  /** List payload — full_name only (body never sent to the client). */
  snapshot: { full_name?: string } | null;
  residents:
    | { first_name: string; last_name: string }[]
    | { first_name: string; last_name: string }
    | null;
  certificate_types:
    | { name: string; requires_appearance: boolean }[]
    | null;
  profiles: { full_name: string | null }[] | null;
};

export type CertificateLogType = { id: string; name: string };

export type CertificateLogFilters = {
  type?: string;
  status?: string;
  from?: string;
  to?: string;
};

/** Presentational props for live URL filters (new). */
export type CertificateLogFiltersProps = {
  certificateTypes: CertificateLogType[];
  selectedType: string;
  selectedStatus: string;
  from: string;
  to: string;
  /** Presentational: e.g. New Certificate button on the toolbar row. */
  trailing?: ReactNode;
};

export type CertificateLogCreateForm = {
  action: (formData: FormData) => Promise<void>;
  residents: {
    id: string;
    first_name: string;
    last_name: string;
  }[];
  certificateTypes: {
    id: string;
    name: string;
    fee: number;
    code: string;
    requires_appearance: boolean;
  }[];
  returnTo: string;
  error?: string;
};

export type CertificateLogPagination = {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  prevHref: string | null;
  nextHref: string | null;
};

export type CertificateLogViewProps = {
  certificateTypes: CertificateLogType[];
  certificates: CertificateLogRow[];
  role: string | null;
  filters: CertificateLogFilters;
  pagination?: CertificateLogPagination;
  error?: string;
  /** Presentational: opens New Certificate modal when provided. */
  createForm?: CertificateLogCreateForm;
  actions: {
    deleteCertificate: (formData: FormData) => Promise<void>;
    issueCertificate: (formData: FormData) => Promise<void>;
    setStatus: (formData: FormData) => Promise<void>;
    verifyAppearance: (formData: FormData) => Promise<void>;
  };
};

export type StatusButtonProps = {
  id: string;
  status: string;
  label: string;
  setStatus: (formData: FormData) => Promise<void>;
};
