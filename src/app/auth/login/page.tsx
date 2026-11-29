import { login } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="min-h-screen flex items-center justify-center">
      <form action={login} className="w-80 space-y-3 rounded-lg border p-6">
        <h1 className="text-xl font-semibold">WelfareCheck</h1>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input name="email" type="email" placeholder="Email" required className="w-full rounded border p-2" />
        <input name="password" type="password" placeholder="Password" required className="w-full rounded border p-2" />
        <button className="w-full rounded bg-black p-2 text-white">Log in</button>
      </form>
    </main>
  );
}