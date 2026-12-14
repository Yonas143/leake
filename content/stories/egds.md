---
company: EGDS
title: An open design system so Ethiopian public websites work in every federal language
people: The Yaltopia team
github: Yaltopia
city: Addis Ababa
stage: Building
solving: Ethiopian public services are built from scratch each time, often only in English or Amharic, and rarely tested for accessibility or slow phones.
tried: We started with design tokens and a few React components, then made every component plain HTML and CSS so Laravel, WordPress and Django sites can copy it too.
now: Tokens and the first components (Button, SkipLink, Alert) are published, with a six-language site and component explorer; it is pre-1.0.
website: https://egds.yaltopia.com
updated: 2026-12-14
---

# The problem

Ministries, regional bureaus and city offices each build their websites and forms from nothing. The result is uneven: some pages exist only in English or Amharic, Ge'ez script is set in fonts that were never tuned for it, and few services are tested with screen readers or on low-end Android phones over a slow connection.

# What we tried

EGDS, the Ethiopian Government Design System, began as design tokens (colour, Ethiopic-first typography, spacing) and accessible React components. Many public sites are not built in React, so the components are also plain HTML and CSS: copy a component from the explorer into a Blade view, a WordPress theme or a static page, and load two stylesheets. A separate PHP port was proposed and then withdrawn for that reason.

Every colour pairing is contrast-tested, every component is axe-tested, and CI fails if a component has no usage policy. Components hold no hard-coded strings, so they work in Amharic, Afaan Oromoo, Tigrinya, Somali, Afar and English.

EGDS is community-led and was started by Yaltopia. It is not an official product of the Government of Ethiopia.

# Where we are now

`@egds/tokens` and `@egds/react` are published, and the site at egds.yaltopia.com runs in six languages with a live component explorer. The project is in early development, before 1.0. Ethiopian calendar date inputs and Ethiopian-time support are on the roadmap.

# What would help

- Native speakers to review the Afaan Oromoo, Tigrinya, Somali and Afar text.
- Civil servants and accessibility testers to try the components on real services.
- Developers to pick up a [good first issue](https://github.com/Yaltopia/EGDS/issues?q=is%3Aopen+label%3A%22good+first+issue%22).

*Added to Leake by Kirubel Kibru Mesfin ([@kirukib](https://github.com/kirukib)), on behalf of the Yaltopia team.*
