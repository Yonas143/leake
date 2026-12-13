# Leake product brief

Updated 13 December 2026.

## Why we are building it

Leake is an open-source project for making useful startup support easier to discover. A founder may need capital, but may also need equipment, workspace, software development, design, professional services, or mentorship. Contributors and investors need context about who is building, what is needed, and whether they can help.

The intended outcome is a relevant, voluntary introduction. Leake does not currently execute investments, transfer money, value equity, or form agreements between participants.

## Who it is for

- Founders and startup teams describing their products and needs.
- Investors exploring startup needs and potential relationships.
- Individuals or organizations offering resources, services, expertise, or in-kind support.
- Teams, companies, mentors, and ecosystem partners seeking useful collaborations.

## Problems we are exploring

The [pain-point register](pain-points.md) contains hypotheses, not validated research findings. We are exploring fragmented discovery, incomplete project context, under-described in-kind offers, and introductions without enough shared context. No customer counts, investment outcomes, or impact metrics have been established.

## Proposed product journey

1. Register or log in.
2. Choose to present a startup, provide support, or explore connections.
3. Describe a product and its needs, or a contribution and its practical limits; select sector context.
4. Explore relevant needs and offers.
5. Review individual, team, or company profiles and supporting evidence.
6. Request an introduction with consent, then contact the other participant directly.

The supplied sketch and [user-flow documentation](user-flow.md) guide the animated homepage walkthrough. Google, GitHub, and Fayda are proposed sign-in options. Full profiles and introduction workflows are planned.

## What exists today

The public website, the explainable matching engine (`npm run demo`), a coordinator dashboard with a fictional demo cohort, documentation, repository, and GitHub contribution forms are available. Direct waitlist, team, and partner forms also save interest privately without an account, using a separate Vercel store. Account pages and a role-protected admin implementation are deployed, but the intended remote Supabase tables and admin authorization have not been completed or verified. Do not describe private submission persistence as operational until the setup and live checks in [Supabase setup](supabase-setup.md) pass.

Public GitHub issues are distinct from private Leake submissions. Existing issues are not automatically imported into the database. The matching score measures selected-need coverage only; it does not assess trust, quality, or investment suitability.

## Principles

- Treat in-kind support as a first-class contribution, with clear scope and limits.
- Explain why an offer appears relevant. Never present tag coverage as a verified endorsement.
- Make the people, project, evidence, needs, and availability understandable.
- Let both sides decide whether to connect.
- Keep a clear distinction between a proposal, an accepted introduction, a contribution, and an agreement.
- Build in public while keeping private submission data restricted to its owner and authorized admins.

## Scope and priorities

See the [feature roadmap](feature-roadmap.md) for status and acceptance criteria. First complete the account/database foundation and verify access controls live. Then validate needs and offer vocabulary with participants before building complete profiles, discovery, and introductions. No release dates are promised.

Payments, escrow, automated equity valuation, executed investment agreements, production identity verification, and guaranteed matching are outside the current implementation. Moderation, report handling, resource availability checks, and privacy requirements must be designed before a broader live matching launch.

## How we will learn

Ask participants about their most recent search for help or opportunity, the steps they took, where it stalled, and what information would have changed a decision. Test small profile and offer prototypes before expanding scope. Record consent and avoid publishing personal research notes without permission.

Potential measures include onboarding completion, completeness of a need or offer, introduction requests, mutually accepted introductions, and follow-up usefulness. These are proposed measures: analytics and baselines are not implemented, and there are no claimed results.

## Collaborate

Use GitHub feature requests for a concrete problem and proposed improvement. Use focused pull requests for implementation. A requested partnership or team role does not establish an agreement, compensation, equity, or repository access.

[Illustrative case studies](case-studies.md) show possible journeys and alternatives. [Why Leake](https://leake.vercel.app/why-leake) presents the brief on the website.
