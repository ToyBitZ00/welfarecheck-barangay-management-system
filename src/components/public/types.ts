export type PublicPostKind = "project" | "activity";

export type PublicBarangayInfo = {
  barangay: string;
  municipality: string;
  province: string;
  facebook_url: string | null;
  public_intro: string | null;
  appointments_enabled?: boolean | null;
  appointments_note?: string | null;
};

export type PublicPostImage = {
  id: string;
  post_id: string;
  storage_path: string;
  alt_text: string;
  sort_order: number;
  url: string | null;
};

export type PublicPost = {
  id: string;
  kind: PublicPostKind;
  title: string;
  body: string;
  event_on: string | null;
  is_published: boolean;
  published_at: string | null;
  cover_path: string | null;
  cover_url: string | null;
  sort_order: number;
  created_at: string;
  created_by_name: string | null;
  updated_at: string;
  images?: PublicPostImage[];
};

export type PublicActionState = {
  error?: string;
  fields?: Record<string, string>;
};

export type PublicOfficialCard = {
  name: string;
  title: string;
  committee?: string | null;
};

export type PublicLandingViewProps = {
  info: PublicBarangayInfo | null;
  posts: PublicPost[];
  /** Optional public officials for the org chart (presentational). */
  officials?: PublicOfficialCard[];
};

export type PublicPostDetailViewProps = {
  info: PublicBarangayInfo | null;
  post: PublicPost;
};

export type PublicCmsListViewProps = {
  posts: PublicPost[];
  canWrite: boolean;
  settings: PublicBarangayInfo | null;
  saveSettingsAction?: (
    prev: PublicActionState,
    formData: FormData
  ) => Promise<PublicActionState>;
};

export type PublicPostFormProps = {
  action: (
    prev: PublicActionState,
    formData: FormData
  ) => Promise<PublicActionState>;
  post?: PublicPost | null;
  cancelHref: string;
  submitLabel: string;
};

export type PublicPostImagesFormProps = {
  postId: string;
  images: PublicPostImage[];
  coverPath: string | null;
  uploadAction: (
    prev: PublicActionState,
    formData: FormData
  ) => Promise<PublicActionState>;
  deleteAction: (formData: FormData) => Promise<void>;
  setCoverAction: (formData: FormData) => Promise<void>;
};

export type PublicSettingsFormProps = {
  settings: PublicBarangayInfo | null;
  action: (
    prev: PublicActionState,
    formData: FormData
  ) => Promise<PublicActionState>;
};
