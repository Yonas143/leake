# Issue resolution status

Updated 13 December 2026. Changes in this branch are proposals awaiting review; nothing has been merged or applied to production.

## Coordinator controls

Issues #10 and #11: request review and reasoned closure, self-assignment, provider-safe slot proposals, private notes, offer verification/pause/archive. Server actions check the verified user and operator RPC. Database permissions and RLS remain authoritative. The new proposal trigger rejects unreviewed requests, unverified/unpublished offers, category mismatches, expired/closed/full slots and self-introductions. Material provider edits clear verification.

Issue #24: missing either Supabase public environment variable shows an accounts-unavailable page for account/admin, skips session refresh, and gives action redirects. Public forms remain available.

Validation: synthetic PGlite users exercise migrations and permission denials. These are local database checks, not hosted acceptance evidence.

## External acceptance gates

- #7, #9: the target project `sunhvtmloqnuubtjvshh` was absent from all four connected Supabase accounts on this date. An owner must connect that project before migrations, coordinator allowlisting, security advisors and the hosted multi-user acceptance checks can be completed. Never invite a cohort based on local checks alone.
- #8: Google/GitHub provider credentials and console access are required for successful/cancelled/failed live OAuth checks.
- #12: requires an owned transactional-email account, sender domain verification and delivery tests; no delivery is claimed.
- #20: retention and partner sharing require the operator's agreement before enrolling a cohort. A written draft alone does not constitute partner agreement.
- #23, #34: independent fluent Amharic review required; #34 also depends on legal review.
- #29: ten real founder stories need permission and real submissions. Do not invent founders or contact people without authorization.
- #30, #31, #36: licensed/local expert review of registration, diaspora, Mesob and tax claims remains required. Keep uncertain guide statements qualified.
- #32: requires actual dated, anonymised registration reports. No fee or timing data has been fabricated.

## Additional work prepared in follow-up PRs

#22: private reporting, blocking and open-request limits. #13–#16: weekly costs, expiry, cohort settings/baseline and aggregate export. #26: holiday-aware metrics. #33: curation checklist. #19: sourced Fayda research decision, deferring production integration. #21: explicit credit referral terms and self-reported progress. #20: public draft policy and private deletion-request path; host agreement and a hosted deletion dry run remain blockers.

## Remaining implementation work

#17 safe profile images; #18 consent-based team membership; #25 assisted accessibility review. The external acceptance gates above remain open.

Leave issues open until their acceptance criteria have been met and reviewed. PR closing references take effect only if an authorized maintainer later merges them.
