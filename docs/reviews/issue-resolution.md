# Leake pilot release and remaining work

13 December 2026

The [pull requests](https://github.com/Yonas143/leake/pulls?q=is%3Apr+is%3Amerged) record which changes reached the application. The database migrations and live acceptance checks are tracked separately in [#7](https://github.com/Yonas143/leake/issues/7) and [#9](https://github.com/Yonas143/leake/issues/9).

| Change | Issues | What to check |
| --- | --- | --- |
| [#39](https://github.com/Yonas143/leake/pull/39) | #10, #11, #24 | Coordinators review, assign and close requests, propose eligible slots and moderate offers. Account and admin pages handle missing configuration. Public forms work without sign-in. |
| [#40](https://github.com/Yonas143/leake/pull/40) | #22 | Reports stay private to coordinators. Blocking stops further proposals between the two members. Each founder can have three open requests. |
| [#41](https://github.com/Yonas143/leake/pull/41) | #13–#16, #26 | Check the cohort dates, baseline, holiday calendar, expiry threshold and time valuation with the host. Sponsor exports contain aggregate figures only. |
| [#42](https://github.com/Yonas143/leake/pull/42) | #19, #20, #21 | Check credit terms and private progress tracking. Confirm closed requests withdraw introductions and paused offers require fresh verification. Fayda integration is deferred. The data policy is a draft. |

## Before inviting founders

- **Database and access** (#7, #9). Connect the Leake Supabase project. Check migration history and apply missing migrations in order. Add a verified coordinator, run the security advisors and test the [pilot plan](../pilot-plan.md) with two unrelated founders, a provider and a non-admin coordinator. Verify that the coordinator sees live data. Automated PostgreSQL tests use synthetic accounts in an isolated database.
- **Authentication** (#8). Configure Google and GitHub sign-in and test successful, cancelled and failed callbacks, linking and onboarding.
- **Retention** (#20). Agree on [retention and partner sharing](../pilot-data-policy.md) with the host and test the manual deletion procedure using synthetic records. A submitted request does not delete an account.

## Remaining product and content work

- Transactional notifications and delivery tests (#12), profile images (#17), team invitations (#18) and assisted accessibility review (#25).
- Amharic translation and independent review (#23, #34). Translate the legal guide after the source text has been checked.
- Founder stories with permission (#29), local registration, diaspora and tax review (#30, #31, #36), and dated registration cost reports (#32). The curation checklist (#33) is tracked in [PR #38](https://github.com/Yonas143/leake/pull/38).
