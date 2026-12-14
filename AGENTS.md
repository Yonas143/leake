# Working on Leake

Leake is an open-source project for matching founders with practical support. The current pilot coordinates access to resources at one startup hub. The [marketplace PRD](docs/PRD.md) and [short design](docs/SDD.md) describe a proposed expansion. Keep proposals, verified behavior and fictional demo results clearly labeled.

## Before changing anything

- Read [CONTRIBUTING.md](CONTRIBUTING.md) and [GOVERNANCE.md](GOVERNANCE.md). Check the current branch, local changes and the issue or request in scope. Preserve unrelated work.
- For pilot behavior, start with the [pilot plan](docs/pilot-plan.md). For data handling, read the [pilot data policy](docs/pilot-data-policy.md) and [member services guide](docs/member-services.md). Check code and migrations when older documentation differs.
- Use Node.js 22 or newer and `npm ci` in a fresh checkout. Run `npm run dev` at `http://localhost:3000`. Use a disposable Supabase project and fictional data for integration work. Keep local configuration in ignored `.env.local` files.

## Find the source of truth

| Area | Edit here |
| --- | --- |
| Landing page | `site/index.html`. The build copies it to `public/`. Preserve the design kit in `site/assets/`. |
| Application | Next.js App Router in `app/`, page styles in `site/style.css` and dashboard styles in `app/dashboard/dashboard.css`. |
| Business rules | Pure modules in `src/` and corresponding tests in `test/`. Run `npm run demo` for the example matcher. |
| Sessions and storage | `utils/`, `proxy.ts`, authenticated server actions and route handlers. |
| Database | Append timestamped SQL files under `supabase/migrations/`. Test both a fresh install and an upgrade. Leave merged migrations intact. |
| Editorial content | `content/stories/` and `content/starter-kit/`. Obtain permission for stories and sources for factual claims. |

## Preserve these behaviors

1. Waitlist, team interest and partner forms work without sign-in. Private Blob receipts confirm storage. Joining the team interest list grants no team membership. Private requests never become public GitHub issues.
2. Recheck identity and permissions on the server and enforce access in Postgres. Derive the actor from the session. Keep privileged credentials server-side. A public profile or team role grants no coordinator privileges.
3. Each party decides independently. Release contact details only to an accepted pair while consent remains valid. Check withdrawal, expiry, cancellation and blocking at the point of use, including delayed jobs.
4. Keep requests and notes private. Use aggregate sponsor reports. Keep real contacts, tokens, private documents and production data out of fixtures, logs, screenshots and GitHub. Follow [SECURITY.md](SECURITY.md) for private reports.
5. Describe what matched and what remains uncertain. A booking requires capacity. Count use only with confirmation. Keep capital conversations separate from delivered in-kind work. Leake does not handle funds, allocate equity or guarantee investments.

## Verify and hand off

- Run `npm test`, `npm run typecheck` and `npm run build`. Report failed or skipped checks. For documentation, also check relative links and examples.
- For permission changes, test unrelated founders, a provider, a non-admin coordinator and a signed-out visitor. Cover denied actions, repeated submissions and stale state. Run through the same application write path as the UI.
- For interface changes, check keyboard navigation, narrow screens, reduced motion, empty states and failure recovery. Keep private entry fields out of analytics.
- Update relevant documentation and the Unreleased section of [CHANGELOG.md](CHANGELOG.md). Keep each PR focused. Describe exactly which checks ran locally, in CI, on a preview or against a hosted service. A green build alone cannot verify a hosted workflow.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
