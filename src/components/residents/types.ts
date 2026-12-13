export type HouseholdOption = {
  id: string;
  household_no: string;
  address: string;
};

export type ResidentValues = {
  first_name: string;
  middle_name: string;
  last_name: string;
  birthdate: string;
  sex: string;
  civil_status: string;
  purok: string;
  is_voter: boolean;
  is_pwd: boolean;
  pwd_details: string;
  is_solo_parent: boolean;
  solo_parent_child_studying: boolean;
  is_4ps: boolean;
  status: string;
  contact_no: string;
  household_id: string;
};

export type ResidentRecord = Partial<ResidentValues> & {
  id?: string;
  first_name: string;
  last_name: string;
  birthdate: string;
  is_voter?: boolean | null;
  is_pwd?: boolean | null;
  is_solo_parent?: boolean | null;
  solo_parent_child_studying?: boolean | null;
  is_4ps?: boolean | null;
};

export type ResidentActionState = {
  error?: string;
  duplicate?: {
    id: string;
    name: string;
  };
};

export type ResidentAction = (
  previousState: ResidentActionState,
  formData: FormData
) => Promise<ResidentActionState>;

/** Server Action shape for updateResident(id, prev, formData). */
export type ResidentUpdateAction = (
  id: string,
  previousState: ResidentActionState,
  formData: FormData
) => Promise<ResidentActionState>;

export type ResidentFormPageProps = {
  title: string;
  action: ResidentAction;
  households: HouseholdOption[];
  resident?: ResidentRecord;
  error?: string;
};

export type ResidentFormProps = {
  action: ResidentAction;
  households: HouseholdOption[];
  resident?: ResidentRecord;
  /** Presentational — when set, Cancel closes instead of navigating. */
  onCancel?: () => void;
  /** Presentational — parent modals sync dirty state for X / Escape / overlay. */
  onDirtyChange?: (dirty: boolean) => void;
};

export type ResidentBadgeVariant =
  | "senior"
  | "pwd"
  | "solo_parent"
  | "4ps"
  | "recheck"
  | "default";

export type ResidentBadgeProps = {
  label: string;
  /** Presentational only — sector color from the design. */
  variant?: ResidentBadgeVariant;
};

export type ResidentRow = {
  id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  birthdate: string;
  sex: string | null;
  civil_status: string | null;
  purok: string | null;
  contact_no: string | null;
  pwd_details: string | null;
  household_id: string | null;
  is_voter: boolean;
  is_pwd: boolean;
  is_solo_parent: boolean;
  solo_parent_child_studying: boolean | null;
  is_4ps: boolean;
  status: string;
  archived_at: string | null;
};

export type ResidentFiltersProps = {
  query: string;
  sector: string;
  status: string;
  showArchived: boolean;
  focusSearch?: boolean;
};

export type ListPaginationProps = {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  prevHref: string | null;
  nextHref: string | null;
};

export type ResidentsViewProps = {
  residents: ResidentRow[];
  role: string | null;
  query: string;
  sector: string;
  status: string;
  showArchived: boolean;
  focusSearch?: boolean;
  returnTo: string;
  pagination?: ListPaginationProps;
  error?: string;
  actions: {
    archiveResident: (formData: FormData) => Promise<void>;
    restoreResident: (formData: FormData) => Promise<void>;
    deleteResident: (formData: FormData) => Promise<void>;
  };
  /** Presentational — powers Add Resident modal without leaving the list. */
  createForm?: {
    action: ResidentAction;
    households: HouseholdOption[];
    error?: string;
  };
  /** Presentational — powers Edit Resident modal with existing values. */
  editForm?: {
    action: ResidentUpdateAction;
    households: HouseholdOption[];
  };
};

export type ResidentAddModalProps = {
  open: boolean;
  onClose: () => void;
  action: ResidentAction;
  households: HouseholdOption[];
  error?: string;
};

export type ResidentEditModalProps = {
  open: boolean;
  onClose: () => void;
  action: ResidentUpdateAction;
  households: HouseholdOption[];
  resident: ResidentRecord & { id: string };
};

export type ResidentDetailViewProps = {
  resident?: {
    id: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    birthdate: string;
    sex: string | null;
    civil_status: string | null;
    purok: string | null;
    contact_no: string | null;
    status: string;
    archived_at: string | null;
    households: { address: string | null }[] | null;
  };
  canCreateCertificate: boolean;
  canManageTransfers?: boolean;
  openTransferId?: string | null;
  error?: string;
};
