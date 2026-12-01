export type LoginViewProps = {
  error?: string;
  login: (formData: FormData) => Promise<void>;
};
