export type HouseholdRow = {
  id: string;
  household_no: string;
  address: string;
  purok: string | null;
  residents: { count: number }[] | null;
};

export type HouseholdsViewProps = {
  households: HouseholdRow[];
  role: string | null;
  error?: string;
  addHousehold: (formData: FormData) => Promise<void>;
  deleteHousehold: (formData: FormData) => Promise<void>;
};
