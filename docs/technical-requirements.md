# Leake technical requirements: technology stack

Updated 13 December 2026. This document maps the current repository to the services it uses. Deployment does not establish that every external service is fully configured.

## What we use for what

| Layer or service | Technology | What it does in Leake | Current state |
| --- | --- | --- | --- |
| Web application | Next.js 16.5.1 | Routes, server-rendered account/admin pages, server actions, and the authentication callback. | Deployed on Vercel. |
| User interface | React 19.3.1 | Interactive product story and account/admin form controls. | Implemented. |
| Application language | TypeScript 7.0.2 and JavaScript | Typed application code, matching logic, and browser interactions. | Implemented; production builds include TypeScript checks. |
| Styling and animation | CSS, SVG, browser JavaScript | Dark/green visual system, moving connection particles, animated user-flow walkthrough, playback controls, and reduced-motion behavior. | Implemented; no animation framework is required. |
| Hosting | Vercel | Builds and serves the Next.js application, including server-side routes. | Production: https://leake.vercel.app/. |
| Deployment integration | Vercel for GitHub | Builds previews for branches/PRs and deploys `main` to production. | Connected to `Yonas143/leake`. |
| Interest forms | Next.js server route + private Vercel Blob | Saves waitlist, team, and partner interest without signing in. | Implemented; separate from Supabase account storage. |
| Authentication | Supabase Auth | Email/password registration, sign-in, sign-out, and session validation. | Account code deployed; live signup flow and project configuration remain unverified. Google, GitHub, and Fayda sign-in are planned. |
| Supabase connection | `@supabase/supabase-js` 2.120.0 | Calls Auth and the database Data API. | Installed and configured with the supplied project URL and publishable key. |
| Session handling | `@supabase/ssr` 0.12.7 | Cookie-based server/browser clients; `proxy.ts` refreshes sessions on account, admin, and auth routes. | Implemented; proxy calls `auth.getUser()` and propagates refreshed cookies. |
| Private database | Supabase-hosted PostgreSQL | Intended persistent storage for private submissions and the admin allowlist. | Migration is committed; applying it to the intended remote project is blocked by project-owner access. |
| Access control | PostgreSQL grants and Row Level Security (RLS) | Members read their own submissions; explicit admins read all submissions and can update review status. | Policies implemented and tested locally; remote activation remains pending. |
| Code and public collaboration | GitHub | Repository, source history, documentation, public signup/issue/feature forms, and PRs. | Available. GitHub issue data is public and separate from private Supabase data. |
| Automated checks | GitHub Actions | Runs `npm ci`, `npm test`, and `npm run build`. | Configured in `.github/workflows/checks.yml`. |
| Runtime and packages | Node.js 22+ and npm | Local development, application builds, and pinned dependencies via the lockfile. | Node 22 is selected in CI. |
| Core tests | Node.js test runner | Tests matching behavior. | Implemented. |
| Database policy tests | PGlite 0.6.3 | Runs PostgreSQL policy tests with synthetic users in an isolated local database. | Implemented. This is not the production database or a backup. |

Versions above are recorded from `package.json`, not a recommendation to upgrade to a different release.

## How the services connect

```mermaid
flowchart TD
    Visitor[Visitor browser] --> Web[Next.js and React on Vercel]
    Web --> Auth[Supabase Auth]
    Web --> API[Supabase Data API]
    API --> Policies[PostgreSQL grants and RLS]
    Policies --> Data[Private submissions and admin allowlist]
    Visitor --> Issues[Public GitHub forms and issues]
    Repo[GitHub repository] --> CI[GitHub Actions checks]
    Repo --> Deploy[Vercel Git deployment]
    Deploy --> Web
```

The website-to-Supabase paths above describe the implemented architecture. The intended private tables are not yet verified as available remotely. Private form entries must never fall back to public GitHub issues automatically; users choose the public alternative explicitly.

## Which data goes where

| Data | Owning service | Notes |
| --- | --- | --- |
| Code, migrations, and product documentation | GitHub | Versioned source; not a backup of live user data. |
| Public issues, feature requests, waitlist/team/partner forms | GitHub Issues | Public submissions require a GitHub account. |
| Authentication accounts and sessions | Supabase Auth | Leake does not store plaintext passwords in application tables. |
| No-sign-in waitlist/team/partner submissions | Private Vercel Blob store | Validated fields saved through `/api/join`; no public read API. |
| Authenticated private member submissions | `public.leake_submissions` in Supabase PostgreSQL | Intended columns: `id`, `user_id`, `kind`, `title`, `message`, `status`, `created_at`. Requires remote migration. |
| Authorized admin membership | `public.leake_admins` in Supabase PostgreSQL | Admins are explicitly allowlisted by user UUID. Signup never grants admin access automatically. |
| Website deployments and assets | Vercel | Built from the repository. |
| Example matching selections | Visitor browser memory | Fictional demo data; selections are not persisted. |

The direct interest forms do not require Supabase Auth, Clerk, or email confirmation. Existing private member-account storage remains a separate setup-dependent workflow.

## Main application paths

| Route or source | Purpose |
| --- | --- |
| `/` | Static landing page (`site/index.html`, served from `public/index.html` by a rewrite in `next.config.ts`): the coordinator dashboard, the request steps, the pilot, and how to contribute. |
| `/why-leake` | Purpose, pain points, feature status, illustrative scenarios, and alternatives. |
| `/join/waitlist`, `/join/team`, `/join/partner` | Direct forms without an account. |
| `/api/join` | Validates and privately stores anonymous interest submissions; write-only to public callers. |
| `/account` | Registration/sign-in, submission creation, and a member's saved entries once database setup is complete. |
| `/admin` | Authorized admin inbox, filters, pagination, and status changes once database/admin setup is complete. |
| `/dashboard`, `/dashboard/requests`, `/dashboard/offers`, `/dashboard/report` | Pilot coordinator dashboard. Coordinators and admins see live data; everyone else sees a labelled fictional cohort. |
| `/onboarding` | Choose a path (startup, provider, company, individual, team) and save a profile and private contact details. |
| `/requests` | A founder's private requests, introduction answers and use confirmation. |
| `/provider` | A provider's offers and slots, introduction answers, booking confirmation and recorded outcomes. |
| `/explore` | Verified, published offers for signed-in members. |
| `src/pilot.js`, `src/pilot-demo.js` | Pilot metrics and sponsor report arithmetic; the fictional demo cohort. |
| `supabase/migrations/20261213102024_leake_pilot_core.sql` | Profiles, contacts, coordinators, offers, slots, requests, notes, introductions and bookings, with RLS and capacity locking. |
| `/auth/callback` | Exchanges a confirmation callback code for a session when the configured Auth flow supplies one. |
| `app/account/actions.ts` | Server actions for auth and private submission creation. |
| `app/admin/actions.ts` | Authenticated, allowlisted status updates. |
| `src/match.js` | Explainable need-coverage ranking; no AI model calls. |
| `site/` | Landing-page HTML, CSS, SVG, and browser animation code. |
| `scripts/prepare-web.js` | Prepares landing content and public assets for Next.js. |

The private Vercel store uses server-only Blob credentials provisioned when it is connected to the project. Never expose these as `NEXT_PUBLIC_` values.

## Required environment configuration

| Variable | Used for | Visibility |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Identifies the intended Supabase project. | Public configuration. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Initializes Supabase clients with the public application key. | Public by design; database access still depends on auth and RLS. |

Use `.env.local` for local configuration and Vercel environment settings for deployments. Keep `.env.local` out of Git. The application does not require a service-role key. Do not add one to a `NEXT_PUBLIC_` variable.

The email-confirmation requirement is a Supabase project setting. The user requested that it be disabled, but that change has not been performed or verified because project-owner access is still unavailable. Removing confirmation text from the UI would not change that setting.

## Services we have not added

| Capability | Decision/status |
| --- | --- |
| Product screenshots, profile images, or pitch-deck uploads | No storage bucket or upload flow is implemented. Select and configure storage when profiles/uploads are built. Supabase Storage is a possible future option, not an existing dependency. |
| Google, GitHub, and Fayda authentication | Planned; no configured provider integrations are claimed. |
| Marketing email or SMS | No dedicated provider or subscription delivery flow is configured. Supabase Auth email delivery settings require owner review. |
| Payments, investment execution, or escrow | Not implemented; no payment provider is selected. |
| AI recommendations | Not implemented; matching (`src/match.js`) uses deterministic tag coverage. |
| Live chat and introduction messaging | Planned product work; no messaging provider is selected. |
| Product analytics and error tracking | No dedicated integration is configured in this repository. |
| Scheduled database backup and restore verification | Not configured or verified by this implementation. Confirm project backup/retention settings before collecting live private data. |

## What is still required to activate private submissions

1. Obtain administration access to the intended Supabase project.
2. Inspect its existing schema and apply the committed Leake migration.
3. Configure the requested email-confirmation behavior and any required callback URLs.
4. Register and authorize the intended Leake administrator using the verified account UUID.
5. Test signup, login, session refresh, submission persistence, member isolation, admin review, and logout against the live project.
6. Confirm delivery, backups, retention, and relevant security-advisor findings for the intended launch scope.

See [Supabase setup](supabase-setup.md) for implementation instructions, [feature roadmap](feature-roadmap.md) for acceptance criteria, and [product brief](product-brief.md) for what Leake is trying to solve.
