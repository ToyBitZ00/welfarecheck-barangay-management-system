<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## WelfareCheck project rules

Barangay Management System (Philippines). Next.js 16 (App Router, TypeScript, Tailwind, Turbopack), Supabase (Postgres, Auth). Fake data only until RLS and roles are done (Data Privacy Act, RA 10173).

### Structure
- Routes: `src/app/auth` and `src/app/dashboard` (no parentheses). URLs are `/auth/login` and `/dashboard/...`. Do not rename.
- Supabase clients: `src/lib/supabase/client.ts` (browser), `src/lib/supabase/server.ts` (server).
- Migrations: `supabase/migrations/` (numbered, next is 004). Never edit an applied migration; add a new one.
- Tables: `profiles`, `households`, `residents`, `certificates`, `barangay_settings`.

### Rules
- Do NOT add `cacheComponents` or `partialPrefetching` to `next.config.ts`. They caused blocking-route errors.
- Never put `await` or Supabase calls at the top level of a file. Keep them inside components or functions.
- Mutations use Server Actions. After editing a Server Action file, restart the dev server.
- PH mobile numbers must match `09XXXXXXXXX`, in both the form and the DB.
- Never commit `.env.local` or keys. Never use real resident data.
- RLS is currently permissive (any logged-in user). Do not assume it is secure; role-based policies are coming.

### Workflow
- One branch per feature: `feature/<name>`. Merge via Pull Request, then `git checkout main && git pull`.
- Formatting: Prettier (`.prettierrc`). Run it before committing.
- Do not edit files outside the task's scope.

### Next up
Role-based access. Roles: `admin` (developer, top level), `secretary` (full barangay ops), `clerk` (certificates, resident lookup), `captain` (approvals, read-only dashboards/reports), `resident` (own appointments only, later). Steps: auto-create `profiles` row on signup (default role: lowest), stricter RLS by role, audit log, certificate header edit limited to secretary and admin. Spec: Barangay Buga requirements (secretary has full barangay access; only admin manages users and roles).