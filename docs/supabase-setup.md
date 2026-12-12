# Supabase and admin setup

The app uses `@supabase/supabase-js` and `@supabase/ssr` with Next.js. `proxy.ts` is Next.js 16's session refresh entry point. It performs a verified auth call and copies refreshed cookies to the response. Protected pages and every mutation recheck identity; database policies enforce access independently of the UI.

## Project configuration

1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and the Vercel environment. Never add a service-role key to browser configuration.
2. As the project owner, inspect existing tables and apply `supabase/migrations/20261212225238_leake_private_submissions.sql` through a connected Supabase administration tool, CLI migration workflow, or the SQL Editor. This creates only `leake_admins` and `leake_submissions`, with explicit grants and RLS.
3. In Supabase Auth URL Configuration, set Site URL to `https://leake.vercel.app` and allow `https://leake.vercel.app/auth/callback`. For local testing allow `http://localhost:3000/auth/callback`. Add an exact preview callback only when testing that deployment.
4. Keep email confirmation enabled. Verify production SMTP delivery and provider rate limits before inviting users. The application does not configure a mail provider.
5. Create your own Leake account at `/account`, confirm the email, and sign in.

## Grant an administrator

Run the following in the SQL Editor, replacing the sample email with the intended, confirmed Leake account. Verify the returned UUID before proceeding. The email is a lookup value, not the role stored by the app.

```sql
select id, email, email_confirmed_at
from auth.users
where lower(email) = lower('your-admin@example.com');
```

Grant only the verified UUID:

```sql
insert into public.leake_admins (user_id)
values ('replace-with-verified-user-uuid')
on conflict (user_id) do nothing;
```

The app has no self-service admin promotion. Only project administrators can change the allowlist. To revoke access, remove that UUID from `leake_admins`; authorization checks read this table for every admin request rather than trusting an editable profile field or stale JWT role claim.

## What is saved

Each private submission contains its owner UUID, category, title, details, review status, and creation timestamp. Categories are waitlist, team, partner, feature, and issue. Members see their own entries. Explicitly authorized admins can read all submissions and change only their status. Statuses are new, reviewing, accepted, and closed. Closed acts as an archive; the UI does not delete records.

No existing GitHub issues are imported. Public GitHub forms remain public. Matching-demo selections are examples and are not stored. Startup and investor profiles, attachments, marketing emails, and introduction workflows are outside this implementation.

## Verify before production

- `npm test` runs the matching checks and PostgreSQL RLS tests in isolated PGlite, with synthetic users. These do not prove that a remote migration has been applied.
- `npm run typecheck` and `npm run build` validate the application.
- Register two confirmed test accounts and a separately authorized admin in the intended project.
- Save a submission as member A; reload and check persistence. Member B must not see it or update its status, even through direct Data API calls.
- The admin should see the submission, filter it, and change its status. Member A should then see that change.
- Anonymous access must not read or insert rows. Regular users must not add themselves to `leake_admins`.
- Check Supabase security advisors after migration and resolve findings for these tables.
- Verify database backups and retention in the project plan. No scheduled backup or restore test has been configured by this code. Keep code and migrations in Git; Git history is not a backup of live submissions.
