export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export type AppointmentPreferredTime = "morning" | "afternoon";

export type PublicCertificateTypeOption = {
  id: string;
  code: string;
  name: string;
  requires_appearance: boolean;
};

export type AppointmentRow = {
  id: string;
  requester_name: string;
  contact_no: string;
  document_type_id: string | null;
  document_label: string | null;
  document_type_name: string | null;
  purpose: string | null;
  preferred_date: string;
  preferred_time: AppointmentPreferredTime | null;
  status: AppointmentStatus;
  scheduled_at: string | null;
  resident_id: string | null;
  resident_name: string | null;
  staff_notes: string | null;
  created_at: string;
  confirmed_at: string | null;
  confirmed_by_name: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
};

export type AppointmentActionState = {
  error?: string;
  success?: boolean;
  fields?: Record<string, string>;
};

export type AppointmentAction = (
  previousState: AppointmentActionState,
  formData: FormData
) => Promise<AppointmentActionState>;

export type AppointmentResidentSearchResult = {
  id: string;
  full_name: string;
  birthdate: string;
  purok: string | null;
};

export type PublicAppointmentInfo = {
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  appointments_enabled: boolean;
  appointments_note: string | null;
};

export type PublicAppointmentFormProps = {
  info: PublicAppointmentInfo;
  documentTypes: PublicCertificateTypeOption[];
  action: AppointmentAction;
};

/** Columns shown on the appointments list (no staff_notes / contact). */
export type AppointmentListRow = Pick<
  AppointmentRow,
  | "id"
  | "requester_name"
  | "document_label"
  | "document_type_name"
  | "preferred_date"
  | "preferred_time"
  | "status"
  | "scheduled_at"
>;

export type AppointmentListProps = {
  appointments: AppointmentListRow[];
  role: string | null;
  query: string;
  status: string;
  dateFrom: string;
  dateTo: string;
};

export type AppointmentDetailProps = {
  appointment: AppointmentRow;
  role: string | null;
  canManage: boolean;
  actions: {
    confirm: AppointmentAction;
    complete: AppointmentAction;
    cancel: AppointmentAction;
    noShow: AppointmentAction;
    linkResident: AppointmentAction;
  };
  searchResidents: (
    query: string
  ) => Promise<AppointmentResidentSearchResult[]>;
};
