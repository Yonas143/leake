# Curating stories and the starter kit

A short checklist so any curator can review pull requests for `content/stories/` and `content/starter-kit/` the same way. Every review also follows the [code of conduct](../CODE_OF_CONDUCT.md) and the ground rules in [CONTRIBUTING.md](../CONTRIBUTING.md).

## Story review checklist

1. **Permission and authorship**
   - The author is writing about their own startup, or has written permission from its founders.
   - The contributor has the right to submit the text under the repository's [MIT licence](../LICENSE).
2. **Facts and sources**
   - Only facts the author can stand behind: no invented users, traction, revenue, investors, or quotes.
   - No fundraising asks, investment offers, or promises of funding or availability.
3. **Private data**
   - No phone numbers, personal email addresses, home or street addresses, ID numbers, pitch decks, or private request details. Stories stay public forever in git history.
   - `city` names a city or region only, never a street address.
4. **Tone**
   - Honest, plain-spoken, and constructive, following the [code of conduct](../CODE_OF_CONDUCT.md).
   - Separates what works or happened today from what is only planned.
5. **Length and file naming**
   - File name uses lowercase letters, digits, and hyphens only (`content/stories/<your-startup>.md`).
   - Story body has the four short sections from [`_template.md`](stories/_template.md); **300 to 700 words** reads well.
6. **Front matter fields**
   - Required fields are filled: `company`, `title`, `stage`, `solving`, `now`, and `updated`.
   - `stage` is one of `Idea`, `Building`, `Pilot`, `Launched`, `Revenue`, or `Paused`.
   - `updated` is formatted as `YYYY-MM-DD`.
   - Optional fields (`people`, `github`, `city`, `tried`, `website`) are accurate, and `website` is a single `https://` link.

## Starter kit review checklist

1. **Facts and sources**
   - Every legal, registration, tax, or procedural claim links to a primary or reputable source.
   - Where sources disagree or rules vary by case, the guide marks the point clearly (for example, *Check with a lawyer*).
2. **Private data and disclaimers**
   - No real personal details, private contacts, or confidential documents.
   - Practical guidance only — not legal, tax, or investment advice.
3. **Tone and length**
   - Clear, direct, and scannable (short sections, bullet steps, and tables) so founders can act on each step.
4. **Topic files and front matter**
   - Each topic is one file in `content/starter-kit/ethiopia/`, named `NN-slug.md`; the number sets the reading order and the slug becomes `/starter-kit/<slug>`.
   - Each topic has `title`, `summary`, `category` (`plan`, `office`, `register`, `abroad`, `tax` or `grow`), `for` (`everyone`, or some of `local`, `diaspora`, `origin`, `foreign`) and `stage` (some of `idea`, `registering`, `running`).
   - The summary says only what the topic says; it must not be firmer than the sourced text.
   - `_kit.md` holds the kit's `title`, `lead` and `reviewed` date. `npm test` checks every field, that every reader type at every stage gets a path, and that links between topics land.

## When to ask for changes or decline

- **Ask for changes** when required front matter is missing or malformed, `updated`/`reviewed` dates are missing, claims lack sources in the starter kit, formatting breaks, or length/clarity needs tightening.
- **Decline** when the submitter lacks founder permission, refuses to remove private/personal data or secrets, includes fundraising asks or investment offers, fabricates metrics or quotes, or violates the [code of conduct](../CODE_OF_CONDUCT.md).

## Updates, removals, and `Paused` stories

- **Updates on founder request:** Founders (or contributors with their permission) can open a pull request or issue to update their story as things change, updating `stage` and `updated`.
- **Removals on founder request:** If a startup's founders ask to remove their story, curators open or merge a pull request deleting its file in `content/stories/` promptly.
- **Marking `Paused` after a year:** If a story has gone **one year without an update** (based on its `updated` date), curators may update its `stage` to `Paused` and refresh `updated`.
