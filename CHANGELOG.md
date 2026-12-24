# Changelog

Notable changes to Leake. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); dates are when the change reached `main`. Add your change under **Unreleased** in the same pull request.

## Unreleased

### Changed

- The landing page says what Leake is first: a startup connector. The hero joins startup needs to who provides them, a table shows what is open, planned or only proposed, and a library section opens the starter kit by topic. The steps, pilot, roadmap and questions use plain words, and the overlapping feature cards are gone.
- The waitlist, team and partner forms check each field in place, explain what happens next, and give a confirmation with a reference. The waitlist shows founders, contributors, hubs and sponsors which option is theirs. Stored fields and values are unchanged.
- The landing page fits a phone's first screen again, fills its pilot and open-source panels, answers what joining the waitlist means, and no longer shows test counts that go out of date.
- The landing page is rebuilt as a static page on a design kit: the coordinator's request queue in the hero, the dashboard with its booking calendar, the three steps of a request, the 30-day pilot, what Leake does for founders, hubs and sponsors, and how to contribute. It is served at `/` from `site/index.html`.
- The matching demo and the animated journey moved off the landing page; the matching engine itself is unchanged.

### Added

- The homepage [roadmap](https://leake.vercel.app/#roadmap) lists the steps before enrollment, pilot goals, contributor tasks and proposed marketplace work from [one checklist](ROADMAP.md). The pilot panel no longer animates unfinished checks as complete.

- The [Ethiopia starter kit](https://leake.vercel.app/starter-kit) is split into topic pages with categories, search and a path based on who the founder is and what stage they are at. Eight founder stories join the For you page.
- Added [contributor instructions](AGENTS.md), a [marketplace PRD](docs/PRD.md) and a [short software design](docs/SDD.md) for review. No marketplace feature is enabled by this change.
- Project rules: [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), [governance](GOVERNANCE.md), [support](SUPPORT.md), [roadmap](ROADMAP.md) and this changelog.
- A fuller [contributing guide](CONTRIBUTING.md) with data rules, setup, project layout, checks and review.
- A pull request template, code owners, and an issue chooser that points security and conduct reports to private channels.
- Type checking in CI.

### Fixed

- The GitHub star count disappears when GitHub can't be reached, instead of showing a dash.
- The selected day in the landing page calendar is readable.
- The landing page heading lines up with the picture beside it, and each roadmap row shows its summary before it is opened.
- Page titles on the account pages no longer repeat the site name.
- An offer that covers a founder's needs but sits outside the contributor's sector or stage preferences is ranked last with the reason, instead of disappearing (#47).

## 0.1.0 - 2026-12-13

### Added

- Pilot MVP: private requests, offers and slots, consent before contact, bookings, confirmed use with a closing reason, and a coordinator dashboard with an aggregated sponsor report (#27).
- Landing page focused on the resources founders use (#5).
- Purpose page, pain points, roadmap and illustrative case studies (#2), and the technology stack (#3).
- Private Supabase submissions and an authorised admin inbox (#1).
- Waitlist, team and partner forms that need no sign-in (#4).
- Matching engine, matching demo, public issue forms and the first landing page.
