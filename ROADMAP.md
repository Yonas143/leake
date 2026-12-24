# Leake roadmap

The [public forms](docs/public-forms.md), [founder stories](https://leake.vercel.app/for-you), [starter kit](https://leake.vercel.app/starter-kit) and [demo dashboard](https://leake.vercel.app/dashboard) are available. The dashboard shows a fictional cohort to signed-out visitors. The [pilot](docs/pilot-plan.md) still needs a hub and hosted verification.

The checklist tracks outcomes. Some steps already have code and still need a hosted test or a partner decision. Check a task only after recording evidence in a pull request or issue. Keep private records out of GitHub.

The [homepage roadmap](https://leake.vercel.app/#roadmap) shows these tasks and their suggested owners. The steps below explain how to verify each one.

## Now · Test the booking process

We test a complete booking with fictional people before inviting any founder.

- [ ] **Connect the pilot database** · Owner · [#7](https://github.com/Yonas143/leake/issues/7)
  Compare the hosted schema and migration history with the repository. Apply only missing migrations in order. Review permissions and database findings on both a new install and an upgrade.
- [ ] **Verify administrator and coordinator access** · Engineering · [#7](https://github.com/Yonas143/leake/issues/7)
  Grant access to verified accounts. A separate non-admin coordinator must see live cohort data and have no access to the private admin inbox.
- [ ] **Test signup and account recovery** · Engineering
  Check email confirmation, signup, sign-out, sign-in, profile edits and password recovery. Confirm that a member can regain access without losing their records.
- [ ] **Enable Google and GitHub sign-in** · Engineering · [#8](https://github.com/Yonas143/leake/issues/8)
  Test both providers, onboarding, cancellation, errors and linking to an existing verified account. Preserve the account ID and private records.
- [ ] **Check the three private interest forms** · QA · [#9](https://github.com/Yonas143/leake/issues/9)
  Submit waitlist, team and partner forms while signed out. Check each receipt and status in the admin inbox. Confirm failed saves do not show success and remove only test records.
- [ ] **Complete a booking in separate sessions** · QA · [#9](https://github.com/Yonas143/leake/issues/9)
  Use two founders, a provider, a non-admin coordinator and an unrelated member. Request and correct a need, propose a slot, accept on both sides, book, confirm use and verify one aggregate outcome. Reject a second booking for the last place.
- [ ] **Check consent, cancellation and blocking** · QA · [#9](https://github.com/Yonas143/leake/issues/9)
  Keep email hidden until both accept. Test decline, expiry, cancellation, blocking and replacement. Verify contact access ends, reminders stop and unused capacity returns. Keep requests, notes and files private.
- [ ] **Rehearse data deletion with the hub** · Owner and hub · [#20](https://github.com/Yonas143/leake/issues/20)
  Agree on retention, partner sharing, backups and a monthly review owner. Test removal across accounts, records, invitations, notifications and private files. Record the result without personal data.
- [ ] **Confirm follow-up and reminders** · Operations · [#12](https://github.com/Yonas143/leake/issues/12)
  Test delivery, retries, duplicates and suppression after withdrawal using controlled addresses. Assign someone to follow up manually until delivery works reliably.
- [ ] **Secure five real slots with one hub** · Owner and hub
  Pick one resource category in Addis Ababa. Confirm the coordinator, dates, baseline, holiday calendar, costs, cancellation rules and how the provider will confirm use. Obtain the hub’s agreement before recruitment.

## Next · Run the 30-day pilot

One hub, one kind of support and ten founders. The numbers in the tasks are goals.

- [ ] **Follow ten founders from request to use** · Coordinator
  Track waiting time, owner, replacement, outcome and reason for non-use. Aim for a median time to booking of three working days or less.
- [ ] **Confirm five uses across at least three teams** · Owner and hub
  Count only provider-confirmed uses. Compare costs and staff time with the baseline. Share an aggregate report and record whether the hub will fund a second cohort.

## Alongside · Improve access and the guides

We fix language and accessibility problems first, then extend the guides and stories.

- [ ] **Explain why an offer matches** · Product and engineering · [#47](https://github.com/Yonas143/leake/issues/47)
  Agree on which sector and stage rules are exclusions. Keep explicit exclusions, show how preferences affect ranking and test offers that cover every need.
- [ ] **Check team invites and portfolio access** · QA
  Test acceptance, expiry and revocation. Verify who can see images before approval and after removal. Team interest alone must never grant membership.
- [ ] **Review Amharic copy and accessibility** · Design and reviewers · [#23](https://github.com/Yonas143/leake/issues/23) [#25](https://github.com/Yonas143/leake/issues/25)
  Get independent fluent review. Test the dashboard, onboarding, request, provider and discovery pages with a keyboard, screen reader, reduced motion, 200% zoom and a 320 px viewport.
- [ ] **Verify and translate the Ethiopia starter kit** · Content reviewers · [#30](https://github.com/Yonas143/leake/issues/30) [#31](https://github.com/Yonas143/leake/issues/31) [#36](https://github.com/Yonas143/leake/issues/36) [#32](https://github.com/Yonas143/leake/issues/32) [#34](https://github.com/Yonas143/leake/issues/34)
  Check local and diaspora registration, foreign co-founders, Mesob, rent and tax guidance with qualified reviewers. Date sources, collect anonymized cost and timeline examples, then independently review the translation.
- [ ] **Add technical guides to the starter kit** · Content reviewers
  Agree on the first topics with founders. Cite and date a source for every factual claim, and get each guide reviewed by someone who has done the work before publishing it.
- [ ] **Publish ten founder stories with permission** · Editors · [#29](https://github.com/Yonas143/leake/issues/29) [#49](https://github.com/Yonas143/leake/issues/49)
  Apply the curation checklist to each story. Include approved projects from the maintainers. Confirm permission, claims and links before publication.

## Proposed · Match time, skills and equipment

A founder could ask for 40 engineering hours and get them from several people.

- [ ] **Group several needs under one milestone** · Product and engineering
  Scope roles to a startup or organization. Let owners preview what each audience sees. Preserve the privacy of all existing pilot requests.
- [ ] **Describe offers in hours, sessions or deliverables** · Engineering
  Record capacity, availability, location, restrictions and what the provider expects in return. Label free, sponsored, discounted and paid work. Contributions confer no automatic equity.
- [ ] **Find a match and agree on a proposal** · Engineering
  Filter by permissions and availability. Explain remaining needs, support saving and declining, and require fresh consent from both parties after a material change.
- [ ] **Give each pair a private workspace** · Engineering
  Support messages, tasks, owners, deadlines and revocable file access. Let members link a public issue or pull request without publishing private conversations.
- [ ] **Confirm partial deliveries and resolve disputes** · Engineering and QA
  Count each delivery once after both sides confirm it. Prevent overbooking, release unused units and keep disputed amounts out of the confirmed total.
- [ ] **Measure responses and completed work** · Operations
  Test ten eligible needs. Aim for six qualified responses within seven days and three confirmed deliveries within 30 days. Investigate unanswered requests before expanding.

## Proposed · Introduce founders to investors

Founders would choose which investors see their summary. It needs an independent review before launch.

- [ ] **Review the proposed scope in each market** · Owner and advisers
  Agree on markets, eligibility, messaging and pricing. Keep investor access off until the proposed activity has been reviewed.
- [ ] **Match founder-approved briefs to investor interests** · Engineering
  Capture market, stage, currency, preferred range and meeting capacity. Keep private notes separate, respect exclusions and revoke access when visibility changes.
- [ ] **Track meetings and agreed follow-ups** · Operations
  After approval, invite five investors and ten consenting founders. Aim for three mutually confirmed meetings and two agreed follow-ups in 30 days. A meeting is never a funding result.
- [ ] **Check readiness for a second hub** · Engineering and owner
  Prove cross-hub isolation, group privacy in reports, reliable totals at scale, recovery after failure and support coverage. Secure a repeat commitment before expanding.

## Not planned

Leake will not hold money, arrange investments, allocate equity or take success fees. Participants handle any agreements independently.

Read the [feature acceptance criteria](docs/feature-roadmap.md), [marketplace proposal](docs/PRD.md) and [software design](docs/SDD.md). Fayda sign-in remains [deferred](docs/fayda-decision.md). To help, [choose an issue](https://github.com/Yonas143/leake/issues) or [suggest a feature](https://github.com/Yonas143/leake/issues/new?template=feature-request.yml).
