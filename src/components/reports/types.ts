export type ReportPeriodKind =
  "monthly" | "quarterly" | "semiannual" | "yearly";

export type ReportStatus = "draft" | "submitted";

export type ReportTypeCode =
  "blotter_summary" | "certificates_summary" | "population_summary";

export type ReportType = {
  id: string;
  code: ReportTypeCode;
  name: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
};

export type BlotterSummarySnapshot = {
  total: number;
  by_type: { formal_complaint: number; record_only: number };
  formal_by_status: {
    open: number;
    under_mediation: number;
    settled: number;
    endorsed: number;
    dismissed: number;
  };
  by_category: Array<{ code: string; name: string; count: number }>;
};

export type CertificatesSummarySnapshot = {
  total: number;
  fees_total: number;
  by_type: Array<{
    code: string;
    name: string;
    count: number;
    fees: number;
  }>;
  by_purpose: Array<{ purpose: string; count: number }>;
};

export type PopulationSummarySnapshot = {
  as_of: string;
  total: number;
  by_sex: { male: number; female: number; unspecified: number };
  by_civil_status: Record<string, number>;
  by_age_group: {
    "0-14": number;
    "15-17": number;
    "18-59": number;
    "60+": number;
  };
  sectors: {
    voters: number;
    pwd: number;
    solo_parent: number;
    senior: number;
    four_ps: number;
  };
  households: number;
  by_purok: Array<{ purok: string; count: number }>;
};

export type ReportSnapshot =
  | BlotterSummarySnapshot
  | CertificatesSummarySnapshot
  | PopulationSummarySnapshot;

export type ReportSubmission = {
  id: string;
  report_type_id: string;
  period_kind: ReportPeriodKind;
  period_start: string;
  period_end: string;
  status: ReportStatus;
  snapshot: ReportSnapshot | null;
  generated_at: string | null;
  generated_by: string | null;
  generated_by_name: string | null;
  submitted_at: string | null;
  submitted_by: string | null;
  submitted_by_name: string | null;
  notes: string | null;
  created_at: string;
  report_types?: Pick<ReportType, "id" | "code" | "name"> | null;
};

export type ReportListRow = {
  id: string;
  status: ReportStatus;
  period_kind: ReportPeriodKind;
  period_start: string;
  period_end: string;
  generated_at: string | null;
  submitted_at: string | null;
  submitted_by_name: string | null;
  type_code: ReportTypeCode;
  type_name: string;
};

export type ReportListProps = {
  rows: ReportListRow[];
  reportTypes: ReportType[];
  filters: { type: string; status: string; year: string };
  years: string[];
  canCreate: boolean;
};

export type ReportNewFormProps = {
  reportTypes: ReportType[];
  createReport: (formData: FormData) => Promise<void>;
  error?: string | null;
};

export type ReportDetailProps = {
  submission: ReportSubmission;
  typeCode: ReportTypeCode;
  typeName: string;
  canWrite: boolean;
  regenerate: (formData?: FormData) => Promise<void>;
  submitReport: (formData?: FormData) => Promise<void>;
  saveNotes: (formData: FormData) => Promise<void>;
  deleteReport: (formData?: FormData) => Promise<void>;
  error?: string | null;
};

export type ReportSnapshotTablesProps = {
  typeCode: ReportTypeCode;
  snapshot: ReportSnapshot | null;
};

export type ReportPrintProps = {
  header: {
    barangay: string;
    municipality: string;
    province: string;
  };
  title: string;
  periodLabel: string;
  typeCode: ReportTypeCode;
  snapshot: ReportSnapshot | null;
  generatedAt: string | null;
  preparedBy: string;
  punongBarangay: string;
};

export type BlotterCategory = {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  sort_order: number;
};

export type BlotterCategoriesSettingsProps = {
  categories: BlotterCategory[];
  addCategory: (formData: FormData) => Promise<void>;
  renameCategory: (formData: FormData) => Promise<void>;
  setCategoryActive: (formData: FormData) => Promise<void>;
  error?: string | null;
};
