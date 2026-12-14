# Leake marketplace

**Product requirements · Proposal v1 · 14 December 2026**

[Current pilot](pilot-plan.md) · [Software design](SDD.md) · [Contributor guide](../AGENTS.md)

## 1. One startup, several needs

A founder should be able to describe the next milestone once, find people who can help with different parts of it, and see what remains uncovered. An investor or contributor should be able to explain exactly what they can offer before either side shares contact details.

**Start with one invite-only network in Addis Ababa.** Recruit through a hub that can verify real capacity. Invite local and diaspora contributors for work that can be delivered remotely. Open investor introductions separately, after independent review of the intended activity in each launch market.

### A fictional example

A cold-storage startup wants to test a prototype before harvest. Its founder creates one project with three requests. The numbers below illustrate the workflow.

| Request | Possible response | What Leake records |
| --- | --- | --- |
| 40 engineering hours for a prototype review | A diaspora engineer offers 16 remote hours and a written review, free of charge. | When both confirm delivery, 16 hours are complete and 24 remain. |
| Two lab sessions in Addis Ababa | A hub offers two local test slots. One is used and the other is cancelled. | One confirmed use and one outstanding session. A replacement can be requested. |
| A funding conversation about a USD 50,000 equipment budget | An investor with relevant interests asks to meet. | A meeting, if both confirm it. The amount describes the founder’s request and contributes nothing to a funding total. |

Each response has its own visibility, consent and outcome. The engineer can help without seeing the funding request. The investor can decline without affecting the lab booking.

### Starting point

Leake already has public interest forms, a matching demo and a hub dashboard. The repository also contains code for profiles, teams, private intake, offers, moderation, consent and bookings. Verify hosted behavior before relying on those paths. The investor role, mixed requests, private workspaces and partial delivery below are proposed additions.

## 2. Who uses it

A person can act for themselves or an organization. They choose the active role before posting, responding or accepting. A role switch never transfers access between organizations.

| Participant | Home screen | First useful outcome |
| --- | --- | --- |
| Founder or authorized teammate | My startups, milestones, open needs and remaining quantities | Receives a relevant response and can explain why it fits. |
| Angel, fund or strategic investor | Investment interests, saved searches, invited opportunities and follow-ups | Accepts a founder-approved meeting or privately passes with a reason. |
| Expert, service company or resource provider | Offers, available units, proposals, calendar and delivery history | Delivers a defined contribution without exceeding available capacity. |
| Hub coordinator | Cohort queue, verification, unanswered requests and replacements | Resolves a stalled request without deciding for a participant. |
| Sponsor | Aggregate report for its program | Sees actual uses, costs and unmet demand without a directory of people. |
| Platform administrator | Organization checks, reports, appeals, access and deletion requests | Resolves a case with a recorded reason and an audit trail. |

### Entry and profiles

- Visitors can read approved stories and guides, join the waitlist, apply to help Leake or propose a partnership without an account. Each form explains who receives it.
- Members sign in to manage private data. Founders add a product summary, stage, sector, operating region, next milestone and optional moderated evidence. A startup owner invites editors or viewers. Invitees decide whether to join.
- Investors describe their organization, markets, sectors, stages, preferred discussion range with currency, exclusions and current capacity for meetings. Contributors describe units, availability, location, eligibility and prior work.
- Show exactly what was checked, by whom and when. An email check, an organization check and a confirmed delivery are distinct signals. None establishes investment quality.

## 3. Discovery and matching

**M1 · Publish a need.** A founder chooses a category, desired result, deadline, location or remote delivery, constraints and visibility. Each request defaults to private. The owner can share a redacted summary with one cohort, selected members or the eligible member directory. A preview shows what each audience will see. Existing private requests stay private.

**M2 · Describe the offer.** Separate capital conversations from in-kind support. For in-kind work capture the deliverable, quantity, unit, start and end dates, dependencies, cancellation policy and what the provider expects in return. Label free, sponsored, discounted and paid offers clearly. Any proposed equity or investment terms require separate review and an independent agreement outside Leake. A contribution creates no automatic equity right.

**M3 · Find a fit.** Founders search offers and investors. Investors and providers browse only summaries shared with them. Save, dismiss or request an introduction. An investor can shortlist a project and assign a follow-up date. A saved item disappears if its audience changes. A participant may subscribe to a digest, change its frequency or turn it off.

1. Exclude unauthorized, blocked, expired, withdrawn and unavailable candidates. Enforce hard constraints such as permitted geography, delivery mode, unit compatibility and explicit sector or stage exclusions.
2. Rank the remaining candidates within each need. Prefer feasible dates, greater coverage of the requested units and relevant declared preferences. For capital, distinguish the total funding goal from the range sought from a single investor. Compare the latter against stated interests and compatible ranges in the same currency. Never combine dollars and hours into one score.
3. Show the reason and the limitation together. For example, “16 of 40 hours available remotely in April. A prototype drawing is required.” Mark missing information as unknown. Use a stable tie-breaker. No paid ranking.
4. If nothing fits, say which constraint limited the search without revealing hidden candidates. Offer to save an alert, edit a preference or ask a coordinator. Never widen visibility automatically.

**M4 · Review a proposal.** The responding party selects a need, explains the relevant experience or mandate, states capacity and proposes the next step. One open proposal per pair and need prevents duplicates. A founder can request a revision, decline, report or accept. A material change creates a new version requiring both parties to decide again.

## 4. From introduction to outcome

**M5 · Mutual consent.** Either side can initiate. Both parties must explicitly approve the same summary and proposed terms. Only then can the pair open a private conversation and choose to reveal contact email. Neither a coordinator nor a teammate can supply another person’s decision. Before confirming, show the exact project, counterparty and fields that will be shared. A declined or expired proposal releases any temporary hold. The need can remain open.

**M6 · Work together.** Each accepted introduction has a private thread, next action, responsible person and due date. A participant can share a specific document with a named recipient and an expiry date. Display the permitted audience before sending. Revocation stops future access through Leake. Explain that copies already downloaded cannot be recalled.

| In-kind work and bookings | Investor conversations |
| --- | --- |
| Agree on units and delivery evidence. Reserve only available capacity. One booking or milestone may cover part of a request. | Review a short founder-approved brief. Request a meeting or additional information. The founder can decline each request separately. |
| The provider records actual units and date. Founder confirms or disputes them. An unresolved discrepancy stays out of the confirmed total. | Record meeting proposed, held, follow-up, passed or closed. Keep personal notes private to their author. |
| A cancellation releases unused units. Offer a replacement against the remaining balance. Track a confirmed pilot booking separately under existing pilot rules. | Discuss financing and complete any agreements independently. Do not infer capital raised from a match, meeting, shared deck or statement of interest. |

**M7 · Collaborate through issues and proposals.** A startup can break a need into tasks with one owner, acceptance criteria and due date. A contributor proposes work and submits evidence. The owner can request changes or accept the result. A completed task counts once through its linked delivery. An optional public GitHub issue or pull request link is a reference only. Never copy a private task, conversation or pitch to GitHub automatically.

**M8 · Close the loop.** Each participant gets a timeline showing action dates and pending decisions. Review reminders appear in the app. A participant can mute, withdraw, block or report at any point. Suppress pending messages on withdrawal. Pause affected work for a coordinator if a safety report involves a live booking. Preserve unrelated projects and contributions.

## 5. Trust and operations

| Control | Required behavior before expansion |
| --- | --- |
| Visibility | Test private, named, cohort and member scopes with unrelated accounts. Hide contact information, private notes and documents from search, previews and exports. |
| Moderation | Review organizations and public evidence. Show the scope and expiry of checks. Record a reason for rejection or suspension and provide an appeal path. Separate self-review from approval. |
| Abuse response | Limit unsolicited requests. Blocking ends discovery, contact access and queued reminders between the pair. A moderator can investigate a report through a scoped case. |
| Privacy and deletion | Provide a private export and deletion path. Inventory files, invites, notifications and backups. Agree retention and any exception with the host before enrollment. |
| Accessibility | Support keyboard navigation, screen readers, 320 px screens, 200% zoom and reduced motion. Keep English fallback. Publish Amharic copy after an independent fluent review. |
| Reporting | Suppress groups smaller than five in sponsor breakdowns by default. Test whether totals or filters could reveal suppressed values. Keep raw contact and investor activity out of sponsor exports. |

### What stays outside the first marketplace release

Leake will not hold or move money, execute investments, price equity, collect transaction commissions, publish a fundraising board or recommend investments. Start with participant-controlled introductions. Review the exact discovery, messaging, geographic and pricing model with qualified advisers before activating investor access. If approval is unresolved, keep that feature off while in-kind support continues.

### Business model to test

Ask a hub or sponsor to pay a fixed fee for a second managed cohort and outcome reporting. Track coordinator time, hosting and support cost per completed use. Test a recurring workspace subscription only if a host wants to repeat the workflow. Keep founder access free during the test. Do not sell contact lists or placement.

## 6. Release plan and decision rules

These are proposed experiments. The pilot figures below come from the [existing plan](pilot-plan.md). No partner, demand, delivery or revenue is assumed.

| Phase | First owner and deliverable | Evidence required to advance |
| --- | --- | --- |
| 0. Make the pilot reliable | Engineering and operations verify the hosted schema, account saves, consent, cancellation, email suppression and recovery. | Two founders, one provider and a non-admin coordinator pass the hosted journey. A fifth unrelated user cannot see private records. Verify private form receipts and a deletion rehearsal. |
| 1. Prove delivery at one hub | Coordinator recruits ten founders for 30 days in one category. Confirm five real slots first. | At least five confirmed uses across three teams. Aim for a median of three working days to booking. Record the backlog and a named buyer’s renewal decision. |
| 2. Expand in-kind support | Product and engineering add multiple needs, partial offers, tasks, evidence and disputes. Invite a small group of local and diaspora providers. | Test ten eligible needs. At least six receive a qualified response in seven days and three reach confirmed delivery in 30 days. No duplicate credit or overbooking. |
| 3. Test private investor discovery | Product and operations review the market scope, invite five investors and obtain ten opt-in founder briefs. | After review, target three mutually confirmed meetings and two agreed follow-ups within 30 days. Record reasons for passes. No contact disclosure before consent. |
| 4. Add a second hub | Operations and engineering introduce isolated organizations, self-service onboarding and sponsor reporting. | Prove separation between hubs, compare service effort and secure a repeat commitment from a budget owner before broader rollout. |

### Measure outcomes separately

- **In-kind completion rate** = published in-kind needs fully delivered within 30 days divided by all published in-kind needs old enough to measure. Report partial progress per unit and show withdrawn, expired and disputed counts alongside it.
- **Investor meeting rate** = opt-in briefs with a meeting confirmed by both parties within 30 days divided by all opt-in briefs old enough to measure. Deduplicate by brief. Report follow-ups separately.
- **Quality and cost** = time to first eligible response, unanswered needs over seven days, cancellations, upheld reports and staff minutes per completion. Publish cohort size and measurement window. Treat a zero denominator as unavailable.

Pause the affected path on any confirmed privacy breach. If response rates are low, interview founders and recruit supply for the missing categories before widening access. If introductions happen but work stalls, improve scope and follow-up before adding more discovery features.
