# Governance

How decisions about Leake are made, and who makes them. This is a young project; the model will change as more people take part, and changes to this file follow the process below.

## Roles

**Contributors** are anyone who opens an issue, reviews, comments, designs, researches, translates or sends a pull request. No permission is needed.

**Triagers** label issues, ask for missing details, close duplicates and mark `good first issue`. Maintainers invite regular contributors to triage.

**Maintainers** review and merge pull requests, run releases, handle conduct and security reports, and own the production deployment and the Supabase project. They are listed below.

**The lead maintainer** has the final say when maintainers can't agree, holds the owner access to GitHub, Vercel and Supabase, and is responsible for the pilot's data.

| Role | Person |
| --- | --- |
| Lead maintainer | Yonas Mulugeta ([@Yonas143](https://github.com/Yonas143)) |

Pilot coordinators, hubs and providers are participants, not maintainers: they shape the product through feedback and the pilot report, and don't get repository access because of that role.

## How decisions are made

1. **Most changes: lazy consensus.** A pull request that passes CI and gets one maintainer's approval can merge, unless someone raised an objection that hasn't been answered.
2. **Larger changes: an issue first.** New features, changes to the data model, consent or permissions, new dependencies or services, and changes to these rules start as an issue. Anyone may comment. A maintainer summarises the outcome on the issue before work is merged.
3. **Sensitive changes: two eyes.** Migrations, row-level security, authentication, consent and anything that handles personal data need a maintainer's approval, and the author can't be the only reviewer.
4. **Deadlock.** If maintainers disagree after discussion, the lead maintainer decides and records the reason on the issue.

Decisions follow the product principles in [docs/product-brief.md](docs/product-brief.md): founders' privacy first, consent before contact, no money handled, and evidence from the pilot over opinion.

## Becoming a triager or maintainer

Contributors who make steady, careful contributions over about two months (merged pull requests, helpful reviews, good issue triage) can be nominated by any maintainer. The maintainers agree on the nomination on a private channel, then ask the person. Maintainers who are inactive for six months move to emeritus status and can return by asking.

## Data and the pilot

Pilot data belongs to the participants who submit it and to the hub that runs the pilot, not to contributors. Only maintainers with a pilot role can access production data, and only to run the pilot. Contributors work with the fictional demo cohort and their own Supabase projects.

## Changing these rules

Open an issue proposing the change and a pull request editing this file. It merges after at least 7 days of public discussion and the lead maintainer's approval.
