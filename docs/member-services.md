# Member services and hosted acceptance

## Connect the intended project

Open the [Leake project](https://supabase.com/dashboard/project/sunhvtmloqnuubtjvshh) in the owning organization. Authorize that organization in the Supabase connection. A working public key only proves that the Auth endpoint is reachable.

Inspect the hosted schema, existing roles and migration ledger first. Compare the ledger to the files in [supabase/migrations](../supabase/migrations) in ascending order. Apply missing files to the confirmed project only. Resolve any discrepancies before applying a migration over existing tables. The member migration uses private Vercel Blob for bytes and Supabase for visibility. The outbox migration requires the standard Supabase service_role role. Run the Supabase security and performance advisors after applying the migrations.

Use a verified account UUID to add a non-admin coordinator. Do not derive privileges from a profile or automatically grant admin to the first signup. Verify two independent founder accounts and a separate provider with the checks in [the pilot plan](pilot-plan.md). With a coordinator signed in, the dashboard must show a live cohort. Record the deployed revision, test roles, pass or fail and cleanup without real contact data. Public form receipts live in private Blob, separate from Supabase.

## Google and GitHub

Set up [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) and [GitHub](https://supabase.com/docs/guides/auth/social-login/auth-github) separately. The provider redirects to the Supabase Auth callback shown by the project. Supabase then redirects to the allowlisted https://leake.vercel.app/auth/callback. Store provider secrets only in the provider configuration. Provider buttons follow the hosted enabled settings.

Use [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking) for verified matching addresses. Leake never joins records by profile contact email. Test a new user, an existing password user with a matching verified address, another address, cancellation, denied consent and an expired callback for both providers. Verify that the existing user keeps their UUID and private records. A missing profile goes to onboarding. If the project lacks the profile table, the callback sends the user to their account with an explanation.

## Teams, images and removal

A member with a saved profile creates a team at /members. Invites are addressed to the verified Auth email, expire after 14 days and can be revoked. Joining requires an explicit acceptance. A decline removes the pending address. Only the owner and invited account can read pending invites. A team has at most 25 pending invitations. Revoke expired invitations to release space.

Up to six JPEG, PNG or WebP images per member, each at most 768 KiB and 12 megapixels. The server re-encodes to WebP and strips metadata. The same private Blob store used by the public forms holds the portfolio/ prefix separately. The member route checks Supabase visibility for every read. Moderators must check consent, captions and external links and remove confidential material, personal contacts, IDs or bank information. Moderators cannot approve their own images. Owners and coordinators can remove images. Verify a private image URL from an unrelated member both before and after approval, then confirm it stops resolving after removal.

## Transactional email

Server-side settings appear in .env.example. Use a verified [Resend](https://resend.com/docs/api-reference/emails/send-email) sender, a Supabase server secret limited to the deployment, and a random CRON_SECRET. Keep LEAKE_MAIL_ENABLED false until the sender and controlled delivery addresses are ready. The Vercel preview environment skips delivery. Inspect pending events before enabling delivery on a populated project.

The database queues event references. Actions request delivery after responding. The [authenticated Vercel cron](https://vercel.com/docs/cron-jobs/manage-cron-jobs) runs daily at 06:00 UTC for retries and follow-ups. A worker claims up to 15 jobs for ten minutes. After five failed claims, investigate the provider before retrying manually. Delivery uses a stable [idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) per job. Delivery cannot be guaranteed exactly once after the provider's deduplication window.

Verify a controlled test invitation, proposal to both sides, acceptance with contact, decline without contact, post-use reminder and a simulated outage. Only verified Auth addresses receive introduction messages. Never send a real person's details to a test address. Verify redaction, provider receipts, retry and cancellation separately. The local suite uses synthetic addresses and a simulated transport. It does not prove live delivery.
