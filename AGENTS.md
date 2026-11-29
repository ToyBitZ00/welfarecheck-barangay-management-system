<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# WelfareCheck: Barangay Management System

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, Supabase (Postgres, Auth), Node.js

## Conventions
- Pages in `src/app`, grouped as `(auth)` and `(dashboard)`
- Supabase clients only via `src/lib/supabase/client.ts` (browser) and `server.ts` (server)
- Default to Server Components; use `"use client"` only when needed
- Mutations through Server Actions in `actions.ts` next to the route
- DB changes only as SQL files in `supabase/migrations/`, never edited in the dashboard alone
- Every table has RLS enabled; never expose the service role key to the client
- Types in `src/types/`; no `any`
- Env vars in `.env.local`; never commit secrets