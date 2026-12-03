export type HouseholdRow = {
  id: string;
  household_no: string;
  address: string;
  purok: string | null;
  residents: { count: number }[] | null;
};

export type HouseholdAction = (formData: FormData) => Promise<void>;

export type HouseholdsViewProps = {
  households: HouseholdRow[];
  role: string | null;
  error?: string;
  addHousehold: HouseholdAction;
  deleteHousehold: HouseholdAction;
};

/** Presentational — opens the add-household modal. */
export type HouseholdAddButtonProps = {
  action: HouseholdAction;
  error?: string;
};

/** Presentational — modal chrome only; form posts to existing addHousehold. */
export type HouseholdAddModalProps = {
  open: boolean;
  onClose: () => void;
  action: HouseholdAction;
  error?: string;
};

/** Presentational — Delete link opens soft-UI confirm modal (same deleteHousehold action). */
export type HouseholdDeleteButtonProps = {
  action: HouseholdAction;
  householdId: string;
  householdNo: string;
};
