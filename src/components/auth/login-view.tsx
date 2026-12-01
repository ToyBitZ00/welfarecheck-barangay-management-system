import { Button, Input, PageHeader } from "@/components/ui/primitives";
import type { LoginViewProps } from "./types";

export default function LoginView({ error, login }: LoginViewProps) {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <form action={login} className="w-80 space-y-3 rounded-panel border p-6">
        <PageHeader title="WelfareCheck" titleClassName="text-xl font-semibold" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full rounded-control border p-control"
        />
        <Input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full rounded-control border p-control"
        />
        <Button className="w-full rounded-control bg-action p-control text-white">
          Log in
        </Button>
      </form>
    </main>
  );
}
