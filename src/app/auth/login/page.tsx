import { login } from "./actions";
import LoginView from "@/components/auth/login-view";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <LoginView error={error} login={login} />;
}