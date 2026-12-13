# Landing page design kit

These files are the subset of the tasteskill design kit (`design-taste-frontend`) that `site/index.html`
loads: the layout system, motion, UI fragments, diagram and moment scripts, the grain shader and six
brand icons. They were traced from the page's own network requests, so nothing here is unused.

- Do not edit them by hand to change the page: change `site/index.html` (its inline `<style>` holds the
  page CSS) and keep the kit as it is.
- Brand icons in `icons/` come from the CC0 SVG Logos set; `icons/icons-credits.json` records source and
  licence. The marks remain their owners' trademarks (nominative use only).
- `scripts/prepare-web.js` copies this folder to `public/assets` on every build.
