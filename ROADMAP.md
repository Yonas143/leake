# Roadmap

What ships next, in order. Updated 13 December 2026. Nothing here has a promised date: the 30-day hub pilot decides what follows it. Detailed acceptance criteria live in [docs/feature-roadmap.md](docs/feature-roadmap.md) and the plan for the pilot in [docs/pilot-plan.md](docs/pilot-plan.md).

To pick something up, comment on its issue. To suggest a change to the order, open a [feature request](https://github.com/Yonas143/leake/issues/new?template=feature-request.yml) with the problem it solves.

## Shipped

- Matching engine that ranks offers by how many of a founder's needs they cover (`src/match.js`).
- Private waitlist, team and partner forms with no sign-in, stored in a private Vercel Blob store.
- Supabase accounts, private member submissions and an admin inbox.
- Pilot MVP: private requests, provider offers and slots, consent before contact, bookings, confirmed use with a closing reason, and a coordinator dashboard with an aggregated sponsor report ([#27](https://github.com/Yonas143/leake/pull/27)).
- Landing page that shows the product, the pilot and how to contribute, plus the project rules: code of conduct, security policy and governance.

## Now: ready for the pilot

These must be done before the first founder is invited.

| Issue | Work | Who can do it |
| --- | --- | --- |
| [#7](https://github.com/Yonas143/leake/issues/7) | Apply the pilot migration and add a coordinator | Owner access |
| [#8](https://github.com/Yonas143/leake/issues/8) | Enable Google and GitHub sign-in in Supabase Auth | Owner access |
| [#9](https://github.com/Yonas143/leake/issues/9) | Verify private intake end to end before inviting the cohort | Anyone, with a test project |
| [#10](https://github.com/Yonas143/leake/issues/10) | Coordinator actions in the dashboard: review, assign, propose a slot, close | Anyone |
| [#11](https://github.com/Yonas143/leake/issues/11) | Let coordinators verify, pause and archive offers | Anyone |
| [#20](https://github.com/Yonas143/leake/issues/20) | Pilot data retention and deletion | Anyone |
| [#24](https://github.com/Yonas143/leake/issues/24) | Show a friendly message when Supabase isn't configured | Good first issue |
| [#25](https://github.com/Yonas143/leake/issues/25) | Accessibility check of the dashboard and new pages | Anyone |

## Next: while the pilot runs

| Issue | Work |
| --- | --- |
| [#12](https://github.com/Yonas143/leake/issues/12) | Email notifications for introductions, bookings and use |
| [#13](https://github.com/Yonas143/leake/issues/13) | Record coordinator time and expenses for cost per verified use |
| [#14](https://github.com/Yonas143/leake/issues/14) | Expire stale introductions and offer one replacement |
| [#15](https://github.com/Yonas143/leake/issues/15) | Move pilot settings out of code and record the hub's baseline |
| [#16](https://github.com/Yonas143/leake/issues/16) | Export the sponsor report |
| [#22](https://github.com/Yonas143/leake/issues/22) | Report and block on introductions; rate-limit requests |
| [#26](https://github.com/Yonas143/leake/issues/26) | Exclude Ethiopian public holidays from working-day counts (good first issue) |

## Later: if the pilot shows the need

| Issue | Work |
| --- | --- |
| [#17](https://github.com/Yonas143/leake/issues/17) | Product screenshots and case-study images on profiles |
| [#18](https://github.com/Yonas143/leake/issues/18) | Team profiles with member invitations |
| [#19](https://github.com/Yonas143/leake/issues/19) | Research and plan Fayda sign-in |
| [#21](https://github.com/Yonas143/leake/issues/21) | Credit referral offer cards |
| [#23](https://github.com/Yonas143/leake/issues/23) | Amharic for founder-facing pages |
| (planned) | Startup, individual and company profiles; needs and in-kind offers; discovery; consent-based introductions |

## Not planned

Leake will not hold money, arrange investment or take success fees. Requests for those features are closed with a link to this section.
