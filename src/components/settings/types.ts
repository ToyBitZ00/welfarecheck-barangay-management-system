export type CertificateType = {
  id: string;
  code: string;
  name: string;
  title: string | null;
  template_body: string | null;
  fee: number;
  is_active: boolean;
};

export type TemplateEditorProps = {
  certificateTypes: CertificateType[];
  saveCertificateType: (formData: FormData) => Promise<void>;
  error?: string;
};

export type Official = {
  id: string;
  position_code: string;
  position_title: string;
  full_name: string | null;
  is_active: boolean;
  sort_order: number;
};

export type CertificateTypeSummary = {
  id: string;
  code: string;
  name: string;
};

export type AssignedSignatory = {
  type_id: string;
  position_code: string;
  sort_order: number;
};

export type OfficialsEditorProps = {
  officials: Official[];
  certificateTypes: CertificateTypeSummary[];
  assignedSignatories: AssignedSignatory[];
  saveOfficial: (formData: FormData) => Promise<void>;
  saveSignatories: (formData: FormData) => Promise<void>;
  error?: string;
};

export type CertificateTemplatesViewProps = TemplateEditorProps;
export type OfficialsSettingsViewProps = OfficialsEditorProps;
