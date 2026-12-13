export type BlotterType = "formal_complaint" | "record_only";
export type BlotterStatus =
  "open" | "under_mediation" | "settled" | "endorsed" | "dismissed" | "closed";
export type BlotterPartyRole = "complainant" | "respondent" | "witness";

export type BlotterParty = {
  id?: string;
  resident_id?: string | null;
  role: BlotterPartyRole;
  full_name: string;
  address: string | null;
  contact_number: string | null;
};

export type BlotterEntryRow = {
  id: string;
  entry_no: string;
  entry_type: BlotterType;
  status: BlotterStatus;
  category: string | null;
  incident_at: string;
  incident_location: string;
  narrative: string;
  recorded_by_name: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};

/** List columns only — no narrative or unused timestamps. */
export type BlotterListEntry = Pick<
  BlotterEntryRow,
  | "id"
  | "entry_no"
  | "entry_type"
  | "status"
  | "incident_at"
  | "incident_location"
  | "recorded_by_name"
  | "archived_at"
>;

export type BlotterUpdate = {
  id: string;
  note: string;
  new_status: BlotterStatus | null;
  created_by_name: string | null;
  created_at: string;
};

export type BlotterActionState = {
  fields?: Record<string, string>;
  error?: string;
};

export type BlotterAction = (
  previousState: BlotterActionState,
  formData: FormData
) => Promise<BlotterActionState>;

export type ResidentSearchResult = {
  id: string;
  full_name: string;
  address: string | null;
  contact_number: string | null;
};

export type BlotterListPagination = {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  prevHref: string | null;
  nextHref: string | null;
};

export type BlotterListProps = {
  entries: BlotterListEntry[];
  role: string | null;
  query: string;
  entryType: string;
  status: string;
  fromDate: string;
  toDate: string;
  showArchived: boolean;
  pagination?: BlotterListPagination;
};

export type BlotterCategoryOption = {
  code: string;
  name: string;
  is_active: boolean;
};

export type BlotterFormProps = {
  action: BlotterAction;
  entry?: BlotterEntryRow;
  parties?: BlotterParty[];
  categories: BlotterCategoryOption[];
  defaultIncidentAt: string;
  searchResidents: (query: string) => Promise<ResidentSearchResult[]>;
};

export type BlotterDetailProps = {
  entry: BlotterEntryRow;
  parties: BlotterParty[];
  updates: BlotterUpdate[];
  role: string | null;
  actions: {
    addUpdate: (
      previousState: BlotterActionState,
      formData: FormData
    ) => Promise<BlotterActionState>;
    archiveEntry: (formData: FormData) => Promise<void>;
    restoreEntry: (formData: FormData) => Promise<void>;
    deleteEntry: (formData: FormData) => Promise<void>;
  };
};
