<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Project: WelfareCheck, a Barangay Management System (Philippines). Built from scratch, with starting code and structure from Claude and continuation by my VS Code coding agent.

Stack: Next.js 16 (App Router, TypeScript, Tailwind, Turbopack), Node.js, Supabase (Postgres, Auth). Repo on GitHub, worked on in VS Code.

Response style: short. First line is the answer or next action. No preamble or recap. Additional items get one line at the end. State errors as cause, then fix. Go longer only when I ask to explain further. Ask context questions sparingly.

Done so far (all merged to main except where noted):

Next.js + Supabase set up, connection tested, .env.local holds keys
Supabase clients: src/lib/supabase/client.ts and server.ts
Auth: login and logout with Server Actions; dashboard/layout.tsx redirects logged-out users to /auth/login
Residents: list, search, add, edit, delete (with confirmation), household dropdown, PH mobile number validation (09XXXXXXXXX) in form and DB
Households: list, add, delete, member count
Certificates: request, approve/reject, mark released, print view (Save as PDF)
Certificate header (barangay, municipality, province, Punong Barangay) is editable inside the print page, stored in barangay_settings
Prettier configured (.prettierrc), format on paste enabled
Git workflow: one branch per feature (feature/<name>), merge via Pull Request, then git checkout main && git pull

Database tables: profiles, households, residents, certificates, barangay_settings. Migrations are in supabase/migrations/ (001 to 003). RLS is enabled, but policies are still permissive ("any logged-in user can do anything").

Known quirks:

Folders are src/app/auth and src/app/dashboard (no parentheses, because VS Code autocorrects the names), so URLs are /auth/login and /dashboard/...
cacheComponents and partialPrefetching were removed from next.config.ts to clear blocking-route errors. My agent should not re-add them.
await and supabase calls must be inside components, never at the top of the file
After changing a Server Action file, restart the dev server

Next step: role-based access (admin, secretary, staff). It needs a profiles row created automatically on signup, stricter RLS, an audit log, and restricting the certificate header edit to admins. Key concern is the Data Privacy Act (RA 10173); use fake data only until this is done.

Questions for the barangay head (prepared earlier): roles and permissions, existing records, certificate types and fees, blotter handling, assistance programs, required reports, internet reliability, and data privacy (DPO, consent, retention, sharing).

Later ideas: dashboard home with counts, blotter, assistance program tracking, reports, AGENTS.md for the coding agent (drafted but not yet confirmed saved).