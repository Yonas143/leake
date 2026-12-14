# Pilot plan: from a match to a resource used

Updated 13 December 2026. A working plan, not a commitment. No partner, funding, filing or pilot result is confirmed.

## The bet

Founders don’t need another list of people or programs. They need an offer with real capacity, an answer from the provider, and a clear next step. Leake should make that handoff work, and show the sponsor what was actually used.

- **First customer to test:** an incubator, university hub or program sponsor that wants more of its cohort to use resources it already has, and needs to show what was delivered.
- **What Leake won’t copy:** discovery directories, mentor matching and deal rooms already exist. The narrower gap is whether a founder can book and use a resource, and whether the operator can see it happened without a second spreadsheet.

## The pilot

One hub, one resource category, ten founders, thirty days.

| Week | What happens |
| --- | --- |
| Before day one | One hub with a named decision-maker and at least five genuinely available slots. Ten founders recruited through the hub, each with a real need in the next 30 days. Record the hub’s current time to confirm a request, or mark the baseline unknown. |
| 1. Set up | List real slots: location, dates, capacity, cost or sponsor cover, eligibility, accessibility and cancellation terms. Test private intake, access and notifications with synthetic records. Don’t invite the cohort until access checks pass. |
| 2. Match by hand | Each founder gives one need, a deadline and a constraint. A coordinator proposes an eligible slot. Both sides consent before contact details are shared. The booking is confirmed in the provider’s own workflow. |
| 3. Follow through | Provider and founder confirm use. Cancellation, no-show, unavailable supply and ineligible requests are tracked separately. Offer one replacement when it helps. Record the date of use, not just the booking date. |
| 4. Review | A one-page summary for the host: requests, completed uses, time to confirmation, causes of failure. Ask whether they’d run a second cohort, who pays, and what budget they can authorise. |

Start with workspace slots unless the partner shows stronger demand and reliable supply for lab time or office hours. Keep startup credits as referrals. Don’t launch every category at once.

## Success and stop rules

- **Target:** at least five confirmed uses across at least three teams. A use counts only when the provider confirms it or gives equivalent evidence.
- **Speed:** a suggested median of three working days from a valid request to a confirmed booking. Also record unresolved requests and staff minutes per completed use, so a fast median can’t hide a backlog.
- **Renewal signal:** a named budget owner agrees to a priced second cohort or gives a clear purchasing route. Compliments and waitlist sign-ups don’t count.
- **Stop or change category:** fewer than five real slots before recruitment, little founder demand, no meaningful improvement, or no partner willing to run again. Don’t automate an unused process.

## The minimum flow, and where it lives in the code

Private request → coordinator review → provider confirms capacity → both sides consent → booking → use confirmed, or the request closes with a reason.

| Step | Table and rule | Page |
| --- | --- | --- |
| Profile and private contact details | `leake_profiles` (visible to members), `leake_contacts` (owner only) | `/onboarding` |
| Offer real capacity | `leake_offers` and `leake_slots`. Only coordinators set `verified_at`; editing what’s offered clears it. Unverified offers aren’t listed or counted. | `/provider`, `/explore` |
| Private request | `leake_requests`. Founders read and correct only their own, and only until review. Providers never read requests. | `/requests` |
| Coordinator review | Coordinators (`leake_coordinators`) and admins review, assign and propose. Private notes live in `leake_request_notes`. | `/dashboard/requests` |
| Consent on both sides | `leake_introductions`. Each side answers once, for itself. Contact details come only from `leake_introduction_contacts()` after both accept. | `/requests`, `/provider` |
| Booking | `leake_bookings`. Needs an accepted introduction. The slot row is locked, so two people can’t take the last place; cancelling frees it. | `/provider` |
| Confirmed use | Only the provider or a coordinator marks a booking `used`, with a date. The founder can add their own confirmation. | `/provider`, `/requests` |
| Sponsor report | Aggregated counts from `src/pilot.js`. No names, emails or notes. | `/dashboard/report` |

The tests in `test/pilot-database.test.js` follow the brief’s acceptance checklist: two unrelated founders, a provider and a non-admin coordinator; cross-account access fails; single-capacity slots can’t be double-booked; cancellations release capacity.

## Who pays, and what for

- **First offer:** a fixed cohort-operations fee to the hub or sponsor for verification, coordination and reporting. Providers keep their own booking or payment arrangements. Founders take part free during the pilot. If there are vouchers, the sponsor pays the provider directly. Leake doesn’t hold money.
- **Illustrative 30-day budget, not a quote:** coordination 24 hours × ETB 600 = ETB 14,400; onboarding and follow-up ETB 3,600; hosting and notifications ETB 1,000; contingency ETB 3,000. Total ETB 22,000, or ETB 4,400 per completed use if five are achieved. Replace these with local quotes and show staff time contributed in kind.

## Guardrails

- Collect only what’s needed to match. Agree retention, deletion, and whether the partner may receive the data, before the cohort starts.
- Never collect model keys, bank details or identity scans. Never use a public GitHub issue to collect private information.
- Keep founder emails and raw notes out of sponsor reports. Give sponsors aggregated evidence first.
- Publish official program links only. Keep investment deals, public securities offers, success fees and money custody out of v1. Get qualified advice before accepting capital-focused introductions as a business activity.
- **Startup credits** are referrals: an offer card with eligibility, expiry and the provider’s link. The provider approves each founder and issues credit to the founder’s own account. Log the referral and founder-reported redemption, never account keys or balances. No sharing, pooling or resale of credits.
- **Keep projects separate.** A paid model-inference service under another brand needs its own supplier, merchant and billing approvals and is not part of Leake.

## Decisions for the founder

1. Pick the pilot category and the applicant route for any program application.
2. Identify one hub decision-maker and ask for a short conversation about one resource they manage today.
3. Before recruiting: verify private intake with synthetic data, confirm at least five real slots, define costs and cancellation terms, agree how completed use is reported, and assign an owner to each request.
4. At day 30: review completed uses, the baseline, staff effort and the hub’s willingness to fund a repeat. Automate only the biggest proven bottleneck.

## Working days and public holidays

`workingDaysBetween(from, to, holidays)` accepts Gregorian `YYYY-MM-DD` dates. `summarize(data, {now, pilot, holidays})` passes the same list to confirmation-time and stalled-request calculations. The start day is excluded, the end day included, weekends excluded and duplicate holidays ignored. Existing callers use an empty list until a pilot-specific calendar is supplied; do not describe those counts as holiday-adjusted.

Before a cohort, the coordinator must confirm the Gregorian holiday dates with the host's published closure calendar and current Ethiopian official holiday announcements. Religious dates may need confirmation. Record the source, year and verification date alongside the pilot's list. Do not reuse a previous year's calendar or silently treat example test dates as an official calendar.

The sponsor report offers a fixed, aggregate-only CSV and browser print/PDF. Live export uses the same coordinator-gated data loader as the page. Signed-out and unconfigured deployments export explicitly labelled fictional demo data; missing live cost records export as “Not recorded,” never zero.

## Cohort settings, expiry and costs

Coordinators use `/dashboard/settings` to confirm dates, targets, baseline, holidays and the unanswered-proposal expiry threshold (initially three working days). The migration seeds a clearly named draft cohort; its numbers are not evidence of a real hub agreement. One cohort is active at a time. Requests retain their cohort ID when a later cohort is activated; active dashboard metrics filter by that ID. Offers remain the shared hub catalogue. An administrator can create a later cohort and switch the active flag transactionally; there is no automatic cohort rollover.

On coordinator dashboard/report loads, the operator-only expiry RPC marks overdue proposals expired and returns requests to reviewed. Expired introductions appear in reasons for non-use, with an explicit replacement next step. The coordinator should offer one replacement, then close with a reason if it cannot be fulfilled. No background schedule or email reminder is claimed. Cancelling a booking withdraws its accepted introduction and frees the request and slot for a new consent-based proposal.

Weekly cost records contain actual minutes, a documented hourly valuation, expenses and an in-kind flag. The report includes contributed staff time in economic cost instead of treating it as free; no records means “Not recorded.” Cost entries are append-only from client sessions. An administrator must investigate/correct mistaken entries before sharing the report. Keep receipts and personal details out of note fields and aggregate exports.

The current small-cohort loader refuses to display live aggregate totals when a query reaches its row cap (500 requests/offers, 1,000 bookings/slots/introductions/profiles, 10,000 weekly costs). It shows explicitly fictional demo data with a capacity warning instead of silently exporting truncated totals. Paginate these queries before expanding beyond the pilot. Bookings and introductions are filtered by the active cohort's request IDs in the database.

## Acceptance record for 13 December 2026

The hosted API responded to Auth settings. Its Data API returned PGRST205 for the request and submission tables. Existing migrations and schema exposure need inspection with the owning project account. No pilot participants were enrolled. No hosted acceptance, advisor clearance or live coordinator dashboard has been verified.

A local check found that the operator role could answer for another person and read raw contacts. The mutual consent migration restricts each answer to its owner. Only the accepted pair can request the contact emails. A coordinator can still propose, withdraw or expire an introduction. Phone numbers stay private. Existing accepted records lacking consent must be reviewed separately. Never backfill consent on behalf of participants.

The local PostgreSQL test in `test/pilot-acceptance.test.js` passed using all migrations, two unrelated synthetic founders, a provider and a non-admin coordinator. It exercised private read and correction, note isolation, single and mutual consent, decline, expiry, cancellation, reuse of a single place and scoped removal of a cancelled case. It verified that rollback left no test accounts or pilot data. The removal check covers only requests, related notes, introductions, bookings and contacts. Auth, Blob, backups, safety holds and partner copies still require operational review.

### Hosted verification

1. Confirm the project identity, take an inventory of existing tables, permissions, hooks and migration history, and inspect the security advisors. Apply only missing migrations in timestamp order after reviewing differences. Validate that the new tables are exposed to the intended roles. Do not use a public API key for administration.
2. Check for accepted rows without both decisions. Resolve them with fresh consent or withdrawal and validate the constraint only when the count is zero.

```sql
select count(*) from public.leake_introductions
where status = 'accepted' and (founder_consent is not true or provider_consent is not true);
```

3. On a disposable hosted test branch with matching schema and no external hooks, run the whole `supabase/tests/pilot_acceptance.sql` file in one database session. It uses synthetic addresses, switches roles to exercise RLS and rolls back. Do not run individual statements or replace the final rollback. Record any errors without personal data. This checks database roles. It does not establish that deployed sessions or email work.
4. Verify a separate non-admin coordinator account by its confirmed Auth UUID before assigning it. Repeat the intake, correction, decline, replacement, mutual acceptance and cancellation flow with four isolated browser sessions and synthetic accounts. Confirm that the coordinator sees live records, that neither member sees another person's private requests, and that cancellation removes access to the contact. Check security advisors again. Record project, revision, date, outcomes and cleanup before inviting the cohort.
