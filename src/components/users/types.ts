export type UserRole =
  | "admin"
  | "secretary"
  | "clerk"
  | "captain"
  | "resident";
export type UserProfile = {
  id: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
};

export type UsersViewProps = {
  profiles: UserProfile[] | null;
  error?: string;
  paramsError?: string;
  availableRoles: UserRole[];
  createAccount: (formData: FormData) => Promise<void>;
  changeRole: (formData: FormData) => Promise<void>;
};
