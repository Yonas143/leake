# Proposed Leake user flow

The homepage's animated walkthrough follows the supplied user-flow sketch:

1. Arrive, register, or log in. Email account pages exist; Google, GitHub, and Fayda are proposed sign-in methods, not connected providers.
2. Choose a startup, contributor/investor, or connection journey.
3. Startups provide a name, services, product screenshots, and needs. Contributors describe what they can offer. A simple onboarding flow and sector selection help discovery.
4. Explore needs and offers to find a potential fit.
5. Review a full individual, team, or company profile. Individual profiles include social/portfolio links, case studies, projects, descriptions, and images. Teams invite members and provide a team name. Companies provide business information.
6. Connect to a person, team, or company and contact them directly to discuss next steps.

This is a product explainer, not a claim that all platform workflows have shipped. Full profiles, provider authentication, introduction matching, and direct contact remain planned. Existing account and database limitations are documented in `supabase-setup.md`.

## Interaction

The walkthrough plays while visible, with pause, previous/next, direct step selection, and selectable journeys. Manual interaction pauses playback. It pauses in background tabs and offscreen. Reduced-motion users start with playback stopped, and CSS motion is disabled. Without JavaScript, all six panels remain visible as a readable explanation.

The animated walkthrough of this flow was on the landing page until the December 2026 redesign; its source (`site/flow.js`) is in the Git history. The landing page now shows the pilot flow instead: request privately, agree before contact, confirm the use.
