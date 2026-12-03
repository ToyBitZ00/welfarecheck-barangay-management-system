export type ResidentOption = {
  id: string;
  first_name: string;
  last_name: string;
};

export type CertificateTypeOption = {
  id: string;
  name: string;
  fee: number;
  code: string;
  requires_appearance: boolean;
};

export type CertificateRequestAction = (formData: FormData) => Promise<void>;

export type CertificateRequestFormProps = {
  residents: ResidentOption[];
  certificateTypes: CertificateTypeOption[];
  selectedResidentId: string;
  returnTo: string;
  error?: string;
  action: CertificateRequestAction;
  /** Presentational: modal cancel instead of link navigation. */
  onCancel?: () => void;
  /** Presentational: dirty tracking for discard confirm. */
  onDirtyChange?: (dirty: boolean) => void;
};

export type CertificateAddModalProps = {
  open: boolean;
  onClose: () => void;
  action: CertificateRequestAction;
  residents: ResidentOption[];
  certificateTypes: CertificateTypeOption[];
  returnTo: string;
  selectedResidentId?: string;
  error?: string;
};

export type CertificateAddButtonProps = {
  action: CertificateRequestAction;
  residents: ResidentOption[];
  certificateTypes: CertificateTypeOption[];
  returnTo: string;
  selectedResidentId?: string;
  error?: string;
  className?: string;
};
