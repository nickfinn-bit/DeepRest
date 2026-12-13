# src: the index

## About

description: The site's source: one module per page, the modules the pages share, the static assets, and the measured list of what Calendly's calendar loads.
aim: To be what scripts/build.mjs renders, with the facts in site.config.json, into the pages in dist/.
numerical_result_summary: 9 page modules plus index.mjs listing them; 7 shared modules in lib/; 11 asset files; 1 data file.

## Contents

- `assets/` — The stylesheet, script, self-hosted Source Serif 4 and Albert Sans fonts with their licences, and images, which the build copies into dist/assets/, so every file here is published.
- `data/` — The hosts, cookies and stored items Calendly's calendar was measured to use before and after the visitor agrees, written by scripts/verify/calendly.mjs and read by lib/third-parties.mjs.
- `lib/` — The modules every page shares: the page shell, the words read from site.copy.json, facts read from site.config.json, inline icons, small UI parts, wording for Nick to check, and the outside services described.
- `pages/` — One module per page, holding its structure, with its words from site.copy.json, and index.mjs listing them in navigation order; each renders to `<slug>/index.html`.
- `preview/` — Four design studies after the sites of Perel, Guralnik, Winch and Epstein, with a switcher bar and their open fonts, which scripts/design-preview.mjs lays over a copy of every page at /designs/ for Nick to choose from; delete it to drop the preview.
