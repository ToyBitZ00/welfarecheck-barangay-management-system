# WelfareCheck: UI Developer Guide

For the two UI developers. Read this fully, then read `AGENTS.md`, and make your coding agent read both.

## 1. What this project is

WelfareCheck is a Barangay Management System for **Barangay Buga** (San Miguel, Philippines). The secretary's goal is "type the details, then print": resident records and print-ready certificates with as few clicks as possible.

Stack: Next.js 16 (App Router, TypeScript, Tailwind, Turbopack), Supabase (Postgres, Auth). Repo on GitHub, worked on in VS Code with AI coding agents.

**Fake data only.** The system will hold personal data protected by the Data Privacy Act (RA 10173). Never enter or share real resident data.

## 2. Team and who does what

| Person | Role |
|---|---|
| Paul (@ToyBitZ00) | Overseer and codebase owner. Builds backend, database and feature logic. Reviews every PR. |
| Designer | Designs in Figma. Does not touch the codebase. |
| UI Developer A (3rd) | Design tokens, shared components, layout/nav, auth, residents, households. |
| UI Developer B (4th) | Certificates, certificate log, settings pages. Print views last. |

Your job: turn the designer's finished Figma screens into working screens on features Paul has already built. You change how things look, not how they work.

## 3. Ground rules

**You may change**
- `src/components/**` (presentational components and shared primitives)
- Page layouts and styling
- The global CSS design tokens

**You must not change** (CODEOWNERS will flag these automatically)
- `supabase/` (migrations, SQL)
- `src/lib/` (Supabase clients, helpers)
- Any `actions.ts` (Server Actions)
- `next.config.ts`, `.env*`, `.github/`, `AGENTS.md`

**Always**
- Pages stay server components: they fetch data, call Server Actions and pass props.
- Presentational components take props and callbacks only. They must **never** import `src/lib/supabase/*` or any `actions.ts`. ESLint enforces this.
- Keep function signatures, prop contracts and routes unchanged. If a design needs data or behavior that doesn't exist, ask Paul; don't build it yourself.
- Ask before adding a dependency.
- Ask Developer A (or Paul) before changing a shared component in `src/components/ui/`.
- Never commit keys or `.env.local`. Never push to `main`.

## 4. Setup

1. Install Node.js 20.9 or newer (`node -v`) and Git.
2. Clone the repo, then run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values Paul sends you privately (Supabase URL and anon key).
4. Run `npm run dev` and open http://localhost:3000/auth/login.
5. Log in with a test account.

You will never receive `SUPABASE_SERVICE_ROLE_KEY`, and you never run database migrations. Only Paul does.

## 5. Test accounts and what each role sees

Paul sends credentials for one test account per role. Log in as each role to check your screens.

| Role | Can do |
|---|---|
| admin | Everything, including hard delete and user management |
| secretary | Everything for barangay operations, issue certificates, edit settings |
| clerk | View and create residents and certificate requests. No delete, no issue, no settings |
| captain | Read-only dashboards, approve certificates |
| resident | No dashboard access (redirected away) |

Buttons that a role cannot use should be hidden or disabled by the existing code. Don't remove those conditions while restyling.

The database is a **shared dev database** with fake data. Don't delete other people's test records.

## 6. Project structure (UI-relevant)

```
src/
  app/
    auth/            login (URL: /auth/login)
    dashboard/       everything after login (URL: /dashboard/...)
  components/
    ui/              shared primitives: Button, Input, Select, Textarea, Checkbox,
                     Badge, Table, Modal/ConfirmDialog, PageHeader, EmptyState, FormField
    <feature>/       presentational components for one feature + types.ts (prop types)
  lib/               OFF LIMITS (Supabase clients, helpers)
```

- Folders are `auth` and `dashboard` with **no parentheses**. Do not rename them.
- Colors, fonts, radius and spacing live as Tailwind theme tokens in the global CSS file (usually `src/app/globals.css`). Use token names, never hardcoded values.
- Each screen handles its own loading, empty and error states.

## 7. Daily workflow

```bash
git checkout main && git pull
git checkout -b feature/ui-<screen>      # one branch per screen
# ... work ...
npm run lint && npx tsc --noEmit && npm run build
git add -A && git commit -m "ui: <screen>"
git push -u origin feature/ui-<screen>
```

Open a Pull Request into `main` using the template. Attach screenshots (desktop and mobile). Paul reviews. After it merges: `git checkout main && git pull`.

One screen per PR. Keep PRs small.

## 8. Working with your coding agent

Most agents read `AGENTS.md` automatically; still name it in your first prompt:

```
Read AGENTS.md and CONTRIBUTING.md fully and follow the ownership rules. I am a UI
developer. Task: <TASK>. Use Tailwind and the existing src/components/ui primitives.
Keep the existing data flow, Server Actions, routes and prop contracts unchanged; only
change markup and styling. Tell me before touching any file outside src/components or
the page's layout. Run lint and build before I commit.
```

Tips:
- Give the agent the Figma frame link or exported images, one screen at a time.
- If the agent wants to edit a file on the off-limits list, stop and ask Paul.
- After the agent finishes, run the app and click through every state yourself.

### Footer for every prompt

Paste this at the bottom of every prompt, after your task:

```
Scope: only <screen>, using the attached Figma frame. Allowed files: src/components/** and
this page's layout/styling. Do not change actions.ts, src/lib, supabase/, next.config.ts,
routes, prop contracts or dependencies; if the design needs any of those, stop and tell me
instead. Use existing src/components/ui primitives and design tokens, no hardcoded colors.
Keep role-based visibility and the loading, empty and error states working. Before editing,
list the files you plan to change. After editing, run npm run lint, npx tsc --noEmit and
npm run build, and list every file you changed.
```

### Heads-ups before sending any prompt

- One task per prompt, one screen per branch. Start a fresh agent chat for each screen so old context doesn't leak in.
- Always attach the Figma frame (link or exported image). Without it, the agent invents the design.
- Review the diff before committing. Run `git status` and check nothing under `supabase/`, `src/lib/` or any `actions.ts` changed. If it did, undo it.
- Never let the agent run migrations, add dependencies, or "fix" the database. Those go to Paul.
- If the agent says the design needs new data or behavior, stop and ask Paul. Don't let it build backend code to make the UI work.
- For bugs, paste the exact error text and ask for the root cause before any change.
- Never put keys or real resident data in a prompt or screenshot.
- Print views: tell the agent to keep the print CSS and one-page layout, and test with Ctrl+P.
- Test as each role that can see the screen after every change.

### Agent response style

Your agent should follow this (it is also in `AGENTS.md`):

```
Keep all responses short. The first line is the answer or the next action. No preamble,
no recap, no "hope this helps". Additional items get one line at the end. State errors
plainly: cause, then fix. If asked to explain further, go longer if needed. Otherwise
stay short.
```

## 9. Work order

**Step 1: Developer A, tokens and shared components (merges first).**
Task: "Update the design tokens in the global CSS and the `src/components/ui` primitives to match the Figma design system frame <link>. Keep prop APIs backward compatible."
Developer B waits for this PR to merge before building screens (use the time to study the Figma frames and plan).

**Step 2: screens, in parallel.**
- Developer A: layout and navigation, login, residents, households.
- Developer B: certificates (request form, list), certificate log, settings pages (templates, officials).

**Last: print views** (certificate print page). Leave these until everything else is done. They must keep working exactly as now:
- Buttons and navigation hidden when printing.
- One short bond page (8.5 x 11 in).
- Test with Ctrl+P before submitting.

When Paul merges a new feature, he writes a short handoff note in the PR (route, roles, data shown). The designer creates an issue for it, and you polish it afterward.

## 10. How the designer hands work to you

The designer opens one GitHub Issue per screen:

```md
**Screen:** <name>
**Figma link:** <link>
**Route:** /dashboard/...
**Roles that see it:** admin / secretary / clerk / captain
**States designed:** default / empty / loading / error
**Notes:** <anything special, e.g. mobile layout>
```

The first deliverable is the design system frame: colors, fonts, spacing, buttons, inputs, badges, tables, modals.

If the design has something the data doesn't provide, comment on the issue and tag Paul. Don't invent fields.

## 11. PR checklist

Before requesting review:
- [ ] Matches the Figma frame (desktop and mobile)
- [ ] Screenshots attached
- [ ] `npm run lint`, `npx tsc --noEmit` and `npm run build` pass
- [ ] No changes to logic, Server Actions, migrations or `src/lib`
- [ ] Checked as each role that can see the screen
- [ ] Empty, loading and error states work
- [ ] Fake data only, no keys committed

Paul checks that no off-limits files changed, that components don't import Supabase or actions, and that behavior is identical.

## 12. Known quirks

- `next.config.ts`: never add `cacheComponents` or `partialPrefetching`. They caused blocking-route errors.
- Never put `await` or Supabase calls at the top level of a file.
- After a Server Action file changes (for example after pulling `main`), restart the dev server.
- Phone numbers use the PH format `09XXXXXXXXX`. Don't change the validation.
- Senior status is derived from birthdate, never stored.
- Issued certificates render from a stored snapshot. Don't switch print views to live data.

## 13. Troubleshooting

State the cause, then the fix.

| Symptom | Cause | Fix |
|---|---|---|
| Page redirects to login | Not logged in, or role is `resident` | Log in with a staff test account |
| "Could not find the table ... in the schema cache" | Database is behind `main` | Tell Paul; he applies the migration |
| Server Action changes not showing | Dev server running old code | Restart `npm run dev` |
| ESLint: restricted import in `src/components` | Component imports Supabase or an action | Pass it in as a prop from `page.tsx` |
| CI fails on your PR | Lint or build error | Run `npm run lint && npm run build` locally and fix |
| Merge conflict in a shared component | Two people edited the same primitive | Pull `main`, resolve, and tell Developer A |

## 14. Getting help

Ask Paul for anything about data, roles, behavior or access. Ask the designer about anything visual. Don't guess on either; a wrong guess in logic code is expensive.