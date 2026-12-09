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
- Migrations: `supabase/migrations/` (numbered, next is 015). Never edit an applied migration; add a new one.
- Tables: `profiles`, `households`, `residents`, `certificates`, `barangay_settings`, `resident_transfers`, `programs` (+ types/members/distributions/payouts), `public_posts` / `public_post_images`, `appointments`.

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

## Response style

Keep all responses short. The first line is the answer or the next action. No preamble, no recap, no "hope this helps". Additional items get one line at the end. State errors plainly: cause, then fix. If asked to explain further, go longer if needed. Otherwise stay short.

## Team and ownership

- Overseer and codebase owner (database, migrations, Server Actions, auth, RLS, feature logic, PR review): Paul. UI developers must not change `supabase/`, `src/lib/`, any `actions.ts`, `next.config.ts`, `.env*`, `.github/` or this file.
- Designer: works in Figma only, no code.
- UI developers (two): implement Figma designs in `src/components/` and page layouts/styling. Pages stay server components that fetch data and pass props; presentational components take props and callbacks only and never import Supabase clients or Server Actions. Do not change function signatures, props contracts or add dependencies without asking Paul. Ask before changing a shared primitive in `src/components/ui/`.
- Branches: `feature/ui-<name>`, one PR per screen, reviewed by Paul. Never commit to `main`. Fake data only. Never commit keys.


## Performance and spacing rules
- Every route segment has a `loading.tsx` using skeletons from `src/components/ui/Skeleton` that mirror the final layout. Slow independent sections sit in `<Suspense>`.
- Fetch independent data in parallel (`Promise.all`), select only needed columns, paginate large lists server-side, and never cache user-specific or sensitive data across users.
- Do not use `"use cache"`, `cacheComponents` or `partialPrefetching`.
- Spacing and sizing follow an 8-point grid (8, 16, 24, 32, 40, 48, 64, ...); 4 only for tight gaps. No arbitrary pixel values in class names; use the design tokens. Print views are exempt.

### Done: roles and security

Roles: `admin` (developer), `secretary`, `clerk`, `captain`, `resident`. RLS is role-based (migration 004). `profiles` row is auto-created on signup (default `resident`). Role changes are guarded by a DB trigger. `audit_log` is written by triggers only; never insert into it manually. Certificate header edit: admin and secretary only. Hard delete of residents: admin only (everyone else archives). User creation needs `SUPABASE_SERVICE_ROLE_KEY` (server only, never `NEXT_PUBLIC`). Always enforce roles in Server Actions too, not only in the UI.

### Done: roles and security (004), resident sectors (005), Certificate of Indigency (006), templates and signatories (007), blotter (008), dashboard home (009), reports (010), transfers (011), programs/ayuda (012), public page (013), appointments (014), UI/logic separation refactor
Hard delete of residents is admin only. Senior status is derived by `isSenior()`, never stored. Reprints render only from `certificates.snapshot`. Blotter: admin and secretary write, captain read, clerk and resident none; status changes only through `add_blotter_update`; narratives never go in URLs, logs or errors. Dashboard stats come from one RPC, `get_dashboard_stats()`. Reports are aggregate-only; submitted `report_submissions.snapshot` is frozen/read-only. Transfers: status only via endorse/accept/cancel RPCs; endorse out sets `transferred_out` and stores `endorsement_snapshot`. Programs: clerk select + `program_members` only; distributions/payouts admin+secretary; finalize via `finalize_distribution`. Public page: anon reads published posts only; CMS admin/secretary. Appointments: public `request_appointment` (anon); staff status via `set_appointment_status`; admin/secretary/clerk manage, captain read; `list_public_certificate_types()` for the form; staff_notes/contact never in URLs/errors. Presentational components in `src/components/**` take props only and may not import Supabase clients or `actions.ts` (ESLint enforces this).

### Next up
KP/census/xlsx/backup optional; production privacy setup. VERIFY resident-account appointment portal later. UI developers implement finished screens in parallel.
Spec: Barangay Buga requirements. VERIFY items stay configurable. Next new migration is 015.
Polish passes before release: 8-point grid, then performance and skeletons.