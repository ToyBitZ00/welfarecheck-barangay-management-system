export type PrintButtonProps = {
  certificateId: string;
  recordPrint: (certificateId: string) => Promise<void>;
};

export type CertificatePrintViewProps = {
  id: string;
  pageSize: string;
  header: {
    barangay: string;
    municipality: string;
    province: string;
  };
  title: string;
  body: string;
  signatories: { name: string; position: string }[];
  requiresAppearance: boolean;
  canEditHeader: boolean;
  settings: {
    barangay: string | null;
    municipality: string | null;
    province: string | null;
    punong_barangay: string | null;
  } | null;
  saveError?: string;
  saveHeader: (formData: FormData) => Promise<void>;
  recordPrint: (certificateId: string) => Promise<void>;
};

export type PrintErrorViewProps = { error: string };
