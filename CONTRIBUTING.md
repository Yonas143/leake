# Contributing to Leake

Leake is an open-source startup connector: founders say what they need, and hubs, mentors and companies say what they can provide. The first pilot books resources one startup hub already offers. A free library gathers startup guides. Code, design, research, testing, translation and documentation all count as contributions.

Before you start, read the [code of conduct](CODE_OF_CONDUCT.md). By taking part you agree to follow it.

## Ground rules

These apply to every issue, pull request, review and discussion.

1. **No real personal data in public.** Issues, pull requests, commits, screenshots, fixtures and test data use fictional names and `.example` addresses. Never paste a founder's request, a provider's capacity, an email address, a phone number or a pitch deck into GitHub.
2. **No secrets.** Never commit `.env` files, Supabase keys, Vercel tokens or service-role keys. If you commit one by mistake, tell a maintainer privately at once (see [SECURITY.md](SECURITY.md)); rewriting history is not enough, the key must be rotated.
3. **No money, no investment claims.** Leake holds no money, arranges no investment and takes no fee. Copy, code and examples must not suggest otherwise, and a match score never promises availability or suitability.
4. **Consent before contact.** Any change that shows one person's details to another must keep the rule that both sides accept first. Changes that touch consent, row-level security or contact details need a maintainer's review.
5. **Shipped, planned and proposed stay apart.** Docs and the website label what works today, what needs setup and what is only planned. Don't describe a planned feature as available.
6. **Security reports are private.** Never open a public issue for a vulnerability; follow [SECURITY.md](SECURITY.md).

## Ways to help

| You want to | Start here |
| --- | --- |
| Fix something small | Issues labelled [`good first issue`](https://github.com/Yonas143/leake/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) |
| Help the hub pilot | Issues labelled [`pilot`](https://github.com/Yonas143/leake/issues?q=is%3Aissue+is%3Aopen+label%3Apilot) |
| Improve accessibility | Issues labelled [`accessibility`](https://github.com/Yonas143/leake/issues?q=is%3Aissue+is%3Aopen+label%3Aaccessibility) |
| Report a bug | The [bug report form](https://github.com/Yonas143/leake/issues/new?template=bug-report.yml) |
| Propose a feature | The [feature request form](https://github.com/Yonas143/leake/issues/new?template=feature-request.yml) |
| Join the core team | The private [team form](https://leake.vercel.app/join/team) |

Issues labelled `needs owner access` need repository or Supabase owner rights; you can still comment with research or a plan.

## Before you write code

- **Small fixes** (typos, broken links, a clear bug with an obvious fix) can go straight to a pull request.
- **Anything larger** starts with an issue describing the user problem and the expected outcome. Comment on the issue to say you're working on it, so two people don't build the same thing. If there is no update for 14 days, the issue is open to someone else.
- **Database, auth and consent changes** need a short plan in the issue first: the tables or policies touched, and how you will test that one member cannot read another's data.

## Set up

Requires Node.js 22 or newer.

```sh
git clone https://github.com/<your-account>/leake.git
cd leake
npm ci
cp .env.example .env.local   # add a Supabase project URL and publishable key for account pages
npm run dev                  # http://localhost:3000
```

The landing page and `/join/*` forms work without Supabase. Account, dashboard and pilot pages need a Supabase project; follow [docs/supabase-setup.md](docs/supabase-setup.md). The coordinator dashboard shows a fictional demo cohort when no live data is available.

## Where things live

| Path | What it is |
| --- | --- |
| `site/index.html` | The landing page: one static document, copied to `public/` on build and served at `/` |
| `site/assets/` | The design kit the landing page loads (layout, motion, UI fragments, icons); see its README |
| `site/style.css` | Styles for the Next.js pages (`/why-leake`, `/join/*`, `/account`, `/dashboard`) |
| `app/` | Next.js App Router pages and server actions |
| `src/` | Framework-free logic: matching, pilot rules, intake validation, demo data |
| `utils/` | Supabase clients, session and storage helpers |
| `supabase/migrations/` | SQL migrations, applied in filename order |
| `test/` | `node --test` suites, including database tests on PGlite |
| `docs/` | Product, pilot and setup documentation |

## Make the change

1. Fork the repository and create a branch from `main`: `feat/<short-name>`, `fix/<short-name>` or `docs/<short-name>`.
2. Keep one change per pull request. A refactor and a feature are two pull requests.
3. Add or update tests for behaviour you change. Logic in `src/` must have a test in `test/`.
4. A new migration gets a new file with a timestamp prefix; never edit a migration that has been merged.
5. Update the docs the change affects, and add a line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md).

### Code style

- TypeScript and modern JavaScript modules; keep dependencies few. Adding one needs a reason in the pull request.
- Server-only code stays server-only (`import 'server-only'`). No Supabase service-role key in the app.
- Write user-facing copy in plain, specific sentences: say what something does, with no exclamation marks and no claims the product can't back.
- Every interactive control has a visible label and works with a keyboard; motion respects `prefers-reduced-motion`.

### Landing page changes

The build generates the homepage roadmap from [ROADMAP.md](ROADMAP.md). For each phase, use a `## Status · Title` heading, a short summary paragraph and a list of tasks. Keep each checkbox, title, suggested owner and issue links on one line. Put the longer acceptance check on the next indented line. Change `[ ]` to `[x]` only with evidence. Run `node scripts/prepare-web.js` to refresh the static preview.

The landing page is plain HTML on a design kit, not React. Edit `site/index.html` and its inline `<style>`; don't edit files in `site/assets/`. Keep each section to one or two screens at 1440×900, keep the left and right edges on the grid, and check 1440, 1024, 768 and 390 widths before you open the pull request. Examples in the page use the fictional demo cohort from `src/pilot-demo.js`.

## Check your work

```sh
npm test            # unit and database tests
npm run typecheck   # TypeScript
npm run build       # production build, including the landing page copy
npm run demo        # the matching engine on example data
```

All three of `test`, `typecheck` and `build` run in CI on every pull request and must pass.

## Commit messages

Write the subject as a plain sentence in the imperative that says what changes for a user: `Add a cancellation reason to closed requests`, not `update stuff`. Keep it under 72 characters, and explain why in the body when it isn't obvious. Reference issues with `Fixes #12` where the change closes one.

## Open the pull request

Fill in the [pull request template](.github/pull_request_template.md): what changed, why, how you tested it, and screenshots for anything visual. Mark it as a draft until it is ready for review.

### Review

- A maintainer reviews every pull request; changes to auth, consent, row-level security or migrations need a maintainer's approval before merge.
- Reviews aim to start within a week. If you hear nothing, comment on the pull request to ask.
- Reply to each review comment, push fixes as new commits, and let the reviewer resolve the thread.
- Maintainers squash-merge, so the pull request title becomes the commit message: make it read well.

- Curators reviewing founder stories or starter-kit guides follow the [curating checklist](content/CURATING.md).


## Licence

Leake is [MIT licensed](LICENSE). By contributing you agree that your contribution is licensed under the same terms, and you confirm you have the right to submit it. Don't submit code, text or images copied from projects whose licence doesn't allow it.

Submitting a form or a pull request doesn't grant repository access or create employment, payment or equity terms. Maintainers can discuss next steps on the issue.
