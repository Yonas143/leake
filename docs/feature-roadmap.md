# Feature roadmap

Updated 13 December 2026. Status reflects implementation and verification, not a release promise.

| Feature | Status | Intended behavior | Acceptance criteria before calling it operational |
| --- | --- | --- | --- |
| Website, purpose page, timeline, animated journey | Available with this change | Explain the product and its current state. | Production routes load, controls work, content remains readable without animation, and planned features stay labeled. |
| Matching demo | Available | Rank fictional offers by selected-need coverage. | Ranking and empty states work; no real investment or suitability claims. |
| GitHub issues and pull requests | Available | Collect public bug reports, feature ideas, partnership/team interest, and source contributions. | Dedicated templates are accessible and public visibility is explained. |
| No-sign-in interest forms | Available | Save waitlist, team, and partner interest privately through a short form. | Verify successful storage, input validation, error states, and no public read access. |
| Account signup and sign-in | Deployed; setup/verification incomplete | Provide account access through Supabase. | Confirm the intended project settings, exercise the configured email-confirmation behavior, and test registration, login, session refresh, and logout live. |
| Private submissions | Setup required | Save waitlist, team, partner, feature, and issue interest privately. | Apply the migration; save and reload a submission; verify a second member cannot read or alter it; verify anonymous access is denied. |
| Admin inbox | Setup required | Explicitly authorized admins review submissions and change status. | Authorize the intended confirmed account; test filters, pagination, status updates, and denial for ordinary members. |
| Pilot coordinator dashboard | Built with demo data; live data needs the pilot migration | Show requests, capacity, consent, bookings, confirmed uses, time to confirmation and an aggregated sponsor report. | Apply `20261213102024_leake_pilot_core.sql`, add a coordinator, and check the numbers against a hand count for a synthetic cohort. |
| Private requests, offers, consent and bookings | Implemented; setup required | Founders request privately, providers list verified capacity, both sides consent before contact, and only providers or coordinators record use. | Run the acceptance checks in `test/pilot-database.test.js` against the live project with two founders, a provider and a coordinator. |
| Google, GitHub, Fayda sign-in | Google and GitHub buttons implemented; providers not configured. Fayda planned | Offer additional onboarding methods. | Configure each provider, review provider-specific requirements and account linking, and test successful, canceled, and failed flows. |
| Startup, individual, team, and company profiles | Planned | Present services, work evidence, screenshots, sector context, team members, and business information. | Validate required fields, owner/edit permissions, invitation consent, public/private visibility, and moderation behavior. |
| Needs and in-kind offers | Planned | Describe capital needs and non-cash contributions with scope and practical limits. | Define and validate resource type, quantity/unit, availability, location, delivery, indicative value where relevant, and proposed terms. Do not assume equity. |
| Discovery and explainable live matching | Planned | Help participants find relevant profiles and offers. | Explain relevance, handle missing/stale information, and distinguish fit from verification or endorsement. |
| Introduction requests and direct contact | Planned | Let both sides decide to connect and share contact details appropriately. | Test request/accept/decline, private contact permissions, abuse reporting, and unwanted-request controls. |
| In-app startup issue boards and contribution proposals | Planned | Let participants describe needs and propose work. | Define ownership, review, discussion, and acceptance states. Keep platform proposals distinct from actual GitHub PRs and executed agreements. |

## Implementation order

1. Complete and verify the Supabase foundation and admin access, then apply the pilot migration.
2. Run the 30-day hub pilot in [the pilot plan](pilot-plan.md) and let its evidence decide what to build next.
3. Validate need/offer vocabulary and profile information with participants.
4. Build profiles and resource discovery with clear permissions.
5. Test mutual-consent introductions and direct contact.
6. Explore in-app collaboration once the core journey is useful.

## How to propose a feature

Open the repository's feature-request form with the participant, specific problem, current workaround, proposed improvement, and a way to assess whether it helps. Keep implementation PRs focused and explain their validation. New research or technical constraints can change this sequence; no dates are committed.
