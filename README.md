# Leake

An open-source startup connector: what startups need, matched with who can provide it.

Founders say what they need. Hubs, mentors and companies say what they can provide. A coordinator suggests a match, and both sides agree before any contact details are shared. A free library, the [starter kit](https://leake.vercel.app/starter-kit), gathers guides on company formation, tax and offices in Ethiopia; technical guides are planned.

The first pilot is narrower: booking the desks or other resources one startup hub already offers, with an aggregated report for sponsors. Leake holds no money and arranges no investment.

**Production: https://leake.vercel.app/** · [Join the waitlist](https://leake.vercel.app/join/waitlist) · [Join the team](https://leake.vercel.app/join/team) · [Bring Leake to your hub](https://leake.vercel.app/join/partner)

The forms are private and need no account. See [public form setup and storage](docs/public-forms.md).

## Status

Follow the [homepage roadmap](https://leake.vercel.app/#roadmap) or open the [launch checklist](ROADMAP.md) for suggested owners, related issues and acceptance checks.

A 30-day pilot is being prepared: one hub in Addis Ababa, ten founders, one resource category, with a target of five uses the provider confirms across at least three teams. No hub partner is confirmed yet. See the [pilot plan](docs/pilot-plan.md) and the [roadmap](ROADMAP.md).

| Works today | Needs setup by the owner | Planned |
| --- | --- | --- |
| Landing and purpose pages, private interest forms, matching engine, dashboard with a fictional cohort | Hosted verification of accounts, profiles, teams, private requests, bookings, admin access and notifications | Multi-need projects, partial in-kind delivery and private investor introductions subject to review |

Match scores measure how many of a founder's needs an offer covers. An offer outside the contributor's preferred sector or stage is listed last, with the reason. They don't assess investment suitability, promise availability or create agreements. All examples are fictional.

## Run it locally

Requires Node.js 22 or newer.

```sh
npm ci
cp .env.example .env.local   # Supabase project URL and publishable key, for account pages
npm run dev                  # http://localhost:3000
npm test
npm run typecheck
npm run build
```

The landing page and `/join/*` forms run without Supabase. For accounts, the admin inbox and the pilot pages, follow [Supabase setup and admin access](docs/supabase-setup.md): apply the migrations, configure Auth redirect URLs and grant your admin account. Source code alone does not prove the remote database is configured.

## How it is built

- **Next.js** (App Router) serves the account, pilot, dashboard and admin pages, with cookie-based **Supabase** auth and Postgres row-level security. No service-role key is used by the app.
- **The landing page** is one static document, `site/index.html`, on a small design kit in `site/assets/`. `scripts/prepare-web.js` fills in the phases from `ROADMAP.md` and writes the page and assets into `public/` and `next.config.ts` rewrites `/` to it.
- **Vercel** hosts production from `main` using the tracked `vercel.json`; the interest forms store submissions in a private **Vercel Blob** store.

[Technical requirements and technology stack](docs/technical-requirements.md) maps each service to its role, data and setup status.

## Documentation

- [Marketplace product requirements](docs/PRD.md) and [short software design](docs/SDD.md) for proposed startup, investor and in-kind introductions beyond the pilot.
- [Pilot plan](docs/pilot-plan.md) and [feature roadmap](docs/feature-roadmap.md) with acceptance criteria
- [Product brief](docs/product-brief.md), [pain points](docs/pain-points.md) and [illustrative case studies](docs/case-studies.md)
- [Proposed user flow](docs/user-flow.md)
- The public [Why Leake page](https://leake.vercel.app/why-leake)
- [Founder stories](https://leake.vercel.app/for-you): one markdown file each in [`content/stories`](content/stories/README.md); add yours with a pull request
- [Starter kit](https://leake.vercel.app/starter-kit) for registering a company in Ethiopia, for local and diaspora founders, in [`content/starter-kit/ethiopia`](content/starter-kit/ethiopia), one markdown file per topic. Readers answer two questions (who is founding, and at what stage) and get their own reading path, or browse six categories and search every topic. It is general information, not legal advice; reviews are tracked in [issues labelled starter-kit](https://github.com/Yonas143/leake/issues?q=is%3Aissue+label%3Astarter-kit)

## Contribute

Everyone is welcome: code, design, research, testing, translation and documentation all count.

- Start with the [contributing guide](CONTRIBUTING.md) and a [good first issue](https://github.com/Yonas143/leake/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
- [Report a bug](https://github.com/Yonas143/leake/issues/new?template=bug-report.yml) or [request a feature](https://github.com/Yonas143/leake/issues/new?template=feature-request.yml). Issues are public: leave out private contact details.
- Report vulnerabilities privately as [SECURITY.md](SECURITY.md) describes.

## Sponsors

Leake's pilot is sponsored by **inbirr** and **Yaltopia Tech**.

## Contributors

| | Name | Role |
| --- | --- | --- |
| <img src="https://github.com/Yonas143.png?size=80" width="40" height="40" alt=""> | Yonas Mulugeta ([@Yonas143](https://github.com/Yonas143)) | Lead maintainer |
| <img src="https://github.com/kirukib.png?size=80" width="40" height="40" alt=""> | Kirubel Kibru Mesfin ([@kirukib](https://github.com/kirukib)) | Maintainer |

Every person whose pull request is merged joins this list and the contributor wall on [leake.vercel.app](https://leake.vercel.app/#community). The full history is in the [contributors graph](https://github.com/Yonas143/leake/graphs/contributors).

The maintainers used Claude and Codex to help with the project's initial setup.

## Project rules

| Document | Covers |
| --- | --- |
| [Code of conduct](CODE_OF_CONDUCT.md) | How we treat each other, and how to report a problem privately |
| [Contributing guide](CONTRIBUTING.md) | Data and privacy rules, setup, checks, commits and review |
| [Security policy](SECURITY.md) | Private vulnerability reports, scope and testing rules |
| [Governance](GOVERNANCE.md) | Roles, how decisions are made, and how to become a maintainer |
| [Support](SUPPORT.md) | Where to ask for help |
| [Roadmap](ROADMAP.md) and [changelog](CHANGELOG.md) | What is next and what has shipped |

## License

MIT. See [LICENSE](LICENSE). Product names and logos shown on the website are trademarks of their owners.
