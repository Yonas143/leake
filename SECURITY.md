# Security policy

Leake stores founders' requests, providers' capacity and contact details that are shared only after both sides consent. A weakness that exposes any of these is serious. Thank you for reporting it privately.

## Supported versions

Only the `main` branch and the production site at <https://leake.vercel.app> are supported. Forks and self-hosted copies should update from `main`.

## How to report

**Don't open a public issue, pull request or discussion about a vulnerability.**

Report it through the private partner form at <https://leake.vercel.app/join/partner>: choose **Other** as the role and start your message with **Security report**. Only maintainers can read these submissions. Include:

- what is affected (a page, route, server action, migration or policy);
- the steps to reproduce, using test accounts and fictional data;
- what an attacker could read, change or delete;
- any fix you suggest.

Don't include real people's data or working secrets in the report.

## What to expect

- We aim to acknowledge a report within 5 working days and to share a first assessment within 10.
- We will keep you updated, agree a disclosure date with you, and credit you in the changelog unless you prefer otherwise.
- There is no paid bug bounty.

## Testing rules

Test only against your own local copy or your own Supabase project. Don't run automated scans, load tests or denial-of-service attempts against the production site, and don't access, change or delete data that isn't yours. Good-faith research that follows these rules will not be pursued.

## In scope

- Row-level security policies and migrations in `supabase/migrations/`.
- Authentication, session handling and redirects (`utils/supabase/`, `app/auth/`, `proxy.ts`).
- The consent rule: contact details visible before both sides accept.
- Server actions and the `/api/join` intake, including storage in Vercel Blob.
- Coordinator and admin authorisation (`/dashboard`, `/admin`).
- Leaked secrets in the repository or its history.

## Out of scope

- Reports from automated scanners without a demonstrated impact.
- Missing security headers on static assets without a working exploit.
- Vulnerabilities in Supabase, Vercel or Next.js themselves: report those to their vendors.
- Social engineering of maintainers or users.

## If you committed a secret

Tell a maintainer through the form above straight away. The key will be rotated in Supabase or Vercel; removing it from Git history alone does not make it safe.
