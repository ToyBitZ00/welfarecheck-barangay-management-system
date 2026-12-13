export type TransferDirection = "out" | "in";
export type TransferStatus = "pending" | "endorsed" | "accepted" | "cancelled";

export type TransferRow = {
  id: string;
  direction: TransferDirection;
  status: TransferStatus;
  resident_id: string | null;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  birthdate: string;
  sex: string | null;
  civil_status: string | null;
  purok: string | null;
  from_barangay: string;
  from_municipality: string;
  from_province: string;
  to_barangay: string;
  to_municipality: string;
  to_province: string;
  notes: string | null;
  endorsement_snapshot: EndorsementSnapshot | null;
  created_at: string;
  created_by_name: string | null;
  endorsed_at: string | null;
  endorsed_by_name: string | null;
  accepted_at: string | null;
  accepted_by_name: string | null;
  cancelled_at: string | null;
  cancelled_by_name: string | null;
};

export type EndorsementSnapshot = {
  first_name?: string;
  middle_name?: string | null;
  last_name?: string;
  birthdate?: string;
  purok?: string | null;
  sex?: string | null;
  civil_status?: string | null;
  from_barangay?: string;
  from_municipality?: string;
  from_province?: string;
  to_barangay?: string;
  to_municipality?: string;
  to_province?: string;
  endorsed_by?: string;
  endorsed_by_name?: string | null;
  endorsed_at?: string;
};

export type TransferActionState = {
  error?: string;
  fields?: Record<string, string>;
  duplicate?: {
    id: string;
    name: string;
  };
};

export type TransferAction = (
  previousState: TransferActionState,
  formData: FormData
) => Promise<TransferActionState>;

export type ResidentSearchResult = {
  id: string;
  full_name: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  birthdate: string;
  sex: string | null;
  civil_status: string | null;
  purok: string | null;
};

export type BarangayDefaults = {
  barangay: string;
  municipality: string;
  province: string;
};

/** Columns shown on the transfers list (no endorsement_snapshot). */
export type TransferListRow = Pick<
  TransferRow,
  | "id"
  | "direction"
  | "status"
  | "first_name"
  | "middle_name"
  | "last_name"
  | "from_barangay"
  | "to_barangay"
  | "created_at"
>;

export type TransferListProps = {
  transfers: TransferListRow[];
  role: string | null;
  query: string;
  direction: string;
  status: string;
};

export type TransferOutFormProps = {
  action: TransferAction;
  searchResidents: (query: string) => Promise<ResidentSearchResult[]>;
  defaults: BarangayDefaults;
  initialResident?: ResidentSearchResult | null;
};

export type TransferInFormProps = {
  action: TransferAction;
  defaults: BarangayDefaults;
};

export type TransferDetailProps = {
  transfer: TransferRow;
  role: string | null;
  actions: {
    endorse: TransferAction;
    accept: TransferAction;
    cancel: TransferAction;
  };
};

export type TransferPrintProps = {
  transfer: TransferRow;
  snapshot: EndorsementSnapshot;
};
