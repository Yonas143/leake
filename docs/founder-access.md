# Founder language and accessibility review

The landing page, onboarding and private requests share the `leake_language` preference. English is the default. The Amharic copy in `site/language.js` and `src/language.js` needs review by another fluent speaker. Missing entries stay in English. Names, contact details, descriptions and submitted requests are never sent for translation. Switching the display does not change submitted category or status codes.

## Review procedure

1. Run `LEAKE_AMHARIC_PREVIEW=true npm run dev` or set that flag for a Vercel preview and rebuild. Export the variable to the build process so the static builder and the server see the same value. Preview alone cannot enable the production site.
2. On the landing page choose አማርኛ. Check the headings, steps, FAQ and waitlist links. Try each profile path, a request correction, withdrawal, mutual consent, decline, and reporting a member. Check that switching back to English preserves the profile input. Confirm Ethiopic glyphs render on a phone with a local speaker.
3. Record the reviewer's approval on the pull request for the revision they checked. Only then enable `LEAKE_AMHARIC_REVIEWED=true` for the production build and server. Rebuild with both flags unset to withdraw the translation. Review future revisions before publication.
4. The starter kit has a separate professional review process. This flag never publishes a translation of legal guidance.

## Local check on 13 December 2026

Chromium with synthetic authentication, a local API fixture, fictional dashboard data and external requests blocked. axe-core ran the WCAG 2.0 and 2.1 A and AA rules. Keyboard checks sampled the first 12 Tab presses and the dashboard skip link. Reflow checks measured controls at 320 CSS pixels and at double CSS zoom in a 1280-pixel viewport. Accessibility tree snapshots included the main landmarks and headings.

| Route | Languages tested | Findings after changes |
| --- | --- | --- |
| /dashboard | English | No axe violations. Skip link reached main. The request table is now keyboard focusable. |
| /onboarding | English and Amharic | No axe violations. Unsaved name survived the return to English. |
| /requests | English and Amharic | No axe violations. Request and correction controls stayed in view. |
| /provider | English | No axe violations or off-screen controls detected. |
| /explore | English | No axe violations or off-screen controls detected. |

The first dashboard scan found 20 low-contrast labels and a scrollable table without keyboard access. The dashboard now has lighter labels, an explicit main landmark, a skip link and named, focusable table regions. The offer and request tables use the same treatment. The chart has a text summary and the status badges retain visible wording.

Before completing #25, test real browser zoom at 200% and VoiceOver or NVDA with a reviewer. Tab through the entire form, change a radio option with arrow keys, trigger a validation error, confirm the active field is announced, expand correction details, and verify the chart summary, badge names, table headings and horizontal scrolling. Check both demo and authenticated coordinator states. The automated sample cannot establish full screen-reader usability.
