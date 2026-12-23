# No-sign-in interest forms

Visitors use `/join/waitlist`, `/join/team`, or `/join/partner` without an account, password, verification email, or Clerk/Supabase sign-in. Legacy `/account?kind=...` links redirect to the corresponding direct form.

## Information collected

All forms collect name, email, a role or interest category, optional organization, optional context, and consent to store the information and contact the person about the request. Team interest also supports optional portfolio and availability fields and requires a short contribution summary. These forms do not subscribe visitors to marketing or promise access, employment, compensation, or a partnership.

## Persistence

`POST /api/join` validates the form on the server and writes a private JSON record to the Vercel Blob store connected to the Leake project. It does not depend on the blocked Supabase migration. The endpoint returns a success reference only after storage accepts the write. Data stays private; neither a public read endpoint nor a public Blob URL is exposed. A receipt lookup confirms only that a reference exists, not its personal details.

Records live under `intake/<kind>/<uuid>.json` and contain the validated fields, ID, creation timestamp, version, and review status. Storage credentials remain server-side in Vercel environment settings; never commit them or send them to the browser. This is a small-volume intake store, not a general replacement for the planned relational profile database.

## Validation and abuse controls

The endpoint limits request size, rejects foreign browser origins, validates category-specific roles and field lengths, requires consent, and checks a hidden honeypot. A private one-minute lock throttles repeated submissions per category and Vercel-forwarded network identity (email fallback outside Vercel). Locks expire after one day. No raw network address is stored; the lock uses a SHA-256 digest. These are basic abuse controls, not a guarantee against automated spam.

Storage and rate-limit errors do not display a saved confirmation. The browser runs the same validation as the server, shows each error beside its field and moves focus to the first one. The form retains typed input on errors and supports a regular URL-encoded POST when JavaScript is unavailable.

## Administration

The existing `/admin` authentication and explicit Supabase admin allowlist remain required. Once that access is configured, the admin page can read website form submissions from the private store and update their review status. Anonymous form access never grants read access, admin access, or status update permission. The Vercel project's authorized owners can also inspect the private store through the Vercel dashboard.

Admin storage updates use an ETag condition to avoid silently overwriting a concurrent edit. Submissions are not copied automatically to GitHub or Supabase. No email/SMS notification is sent by the intake endpoint.

## Verification

Use synthetic `.invalid` email addresses for end-to-end tests. Confirm a valid submission creates a private record; invalid/oversized/cross-origin submissions fail; errors do not claim success; and unauthenticated visitors cannot access the stored record or admin inbox. Delete only the exact synthetic records created by the test, never real submissions.
