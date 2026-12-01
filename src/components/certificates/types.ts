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

export type CertificateRequestFormProps = {
  residents: ResidentOption[];
  certificateTypes: CertificateTypeOption[];
  selectedResidentId: string;
  returnTo: string;
  error?: string;
  action: (formData: FormData) => Promise<void>;
};
