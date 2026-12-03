export type ProgramStatus = "draft" | "active" | "closed";
export type ProgramSource = "barangay" | "municipal" | "provincial" | "other";
export type DistributionStatus = "draft" | "finalized";

export type ProgramTypeRow = {
  id: string;
  code: string;
  name: string;
  allows_payouts: boolean;
  is_active: boolean;
  sort_order: number;
};

export type ProgramRow = {
  id: string;
  type_id: string;
  title: string;
  description: string | null;
  status: ProgramStatus;
  source: ProgramSource;
  source_detail: string | null;
  starts_on: string | null;
  ends_on: string | null;
  notes: string | null;
  archived_at: string | null;
  created_at: string;
  created_by_name: string | null;
  updated_at: string;
  updated_by_name: string | null;
  program_type?: ProgramTypeRow | null;
  member_count?: number;
  distribution_count?: number;
};

export type ProgramMemberRow = {
  id: string;
  program_id: string;
  resident_id: string;
  enrolled_at: string;
  referral_note: string | null;
  notes: string | null;
  resident?: {
    id: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    birthdate: string;
    is_pwd: boolean;
    purok: string | null;
    status: string;
  } | null;
};

export type ProgramDistributionRow = {
  id: string;
  program_id: string;
  title: string;
  distribution_date: string;
  source: ProgramSource;
  source_detail: string | null;
  amount_per_person: number | null;
  status: DistributionStatus;
  notes: string | null;
  created_at: string;
  created_by_name: string | null;
  finalized_at: string | null;
  finalized_by_name: string | null;
  payout_count?: number;
};

export type ProgramPayoutRow = {
  id: string;
  distribution_id: string;
  resident_id: string;
  amount: number;
  paid_at: string | null;
  received: boolean;
  notes: string | null;
  resident?: {
    id: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    birthdate: string;
    purok: string | null;
  } | null;
};

export type ProgramActionState = {
  error?: string;
  fields?: Record<string, string>;
};

export type ProgramAction = (
  previousState: ProgramActionState,
  formData: FormData
) => Promise<ProgramActionState>;

export type ResidentSearchResult = {
  id: string;
  full_name: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  birthdate: string;
  is_pwd: boolean;
  purok: string | null;
};

export type ProgramListProps = {
  programs: ProgramRow[];
  role: string | null;
  query: string;
  status: string;
  typeId: string;
  types: ProgramTypeRow[];
  canWrite: boolean;
};

export type ProgramFormProps = {
  action: ProgramAction;
  types: ProgramTypeRow[];
  program?: ProgramRow | null;
  cancelHref: string;
  submitLabel: string;
};

export type ProgramDetailProps = {
  program: ProgramRow;
  programType: ProgramTypeRow;
  members: ProgramMemberRow[];
  distributions: ProgramDistributionRow[];
  role: string | null;
  canManageProgram: boolean;
  canManageMembers: boolean;
  canManagePayouts: boolean;
  enrollAction: ProgramAction;
  removeMemberAction: (memberId: string, formData?: FormData) => Promise<void>;
  searchResidents: (query: string) => Promise<ResidentSearchResult[]>;
  createDistributionAction: ProgramAction;
  closeProgramAction: ((formData?: FormData) => Promise<void>) | null;
  activateProgramAction: ((formData?: FormData) => Promise<void>) | null;
  deleteProgramAction: ((formData?: FormData) => Promise<void>) | null;
};

export type DistributionDetailProps = {
  program: ProgramRow;
  programType: ProgramTypeRow;
  distribution: ProgramDistributionRow;
  payouts: ProgramPayoutRow[];
  members: ProgramMemberRow[];
  role: string | null;
  canManagePayouts: boolean;
  addPayoutAction: ProgramAction;
  updatePayoutAction: ProgramAction;
  removePayoutAction: (payoutId: string, formData?: FormData) => Promise<void>;
  finalizeAction: ((formData?: FormData) => Promise<void>) | null;
  deleteDistributionAction: ((formData?: FormData) => Promise<void>) | null;
};

export type MembersPrintProps = {
  program: ProgramRow;
  programType: ProgramTypeRow;
  members: ProgramMemberRow[];
};

export type PayoutRosterPrintProps = {
  program: ProgramRow;
  programType: ProgramTypeRow;
  distribution: ProgramDistributionRow;
  payouts: ProgramPayoutRow[];
};
