# DeepRest website

The website of DeepRest, Nick Finnemore's tech-addiction mentoring practice for students and young adults, live at **https://deepestrest.com/**. Eight pages plus an error page; sessions are booked through Calendly, whose calendar loads only after the visitor agrees to its cookies. It is a static site, built by a small Node script with no dependencies and published to GitHub Pages.

## About

description: How the DeepRest website is built, checked and published, and where its facts and design specs are kept.
aim: To let anyone working on the site build, verify and publish it without breaking its rules on facts, titles and claims.
numerical_result_summary: 9 pages (8 plus an error page); 6 commands to install, build, serve and check the site; 3 devDependencies, all for checking; 2 design documents.

## Facts

Every fact the site states lives in `site.config.json`, with where it came from under `_sources`. Facts that are not known are left off the pages and listed under `_dropped`; `npm run build` copies that list, and the wording Nick should check, into [PLACEHOLDERS.md](PLACEHOLDERS.md).

Nick is a mentor: the site never calls him a psychologist, therapist or counsellor, uses no HCPC or BPS title, and makes no clinical claim. That he studied psychology is a fact, not a title: "psychology" may appear only in the phrases of his background as he gave it. `npm run verify:facts` checks every page for these, for any detail of his background beyond his own words, and for any figure without a recorded source.

## Designs

[docs/DESIGN-VERSIONS.md](docs/DESIGN-VERSIONS.md) sets out three designs for the whole site, each drawn from the sites of leading psychologists and practices, for Nick to choose from. Each is built on a branch of its own and previewed at an unlinked `noindex` path; the live pages stay as they are until he picks one.

[docs/DESIGN-NY.md](docs/DESIGN-NY.md) is the design now built in `src/`, drawn from the sites of four famed New York psychotherapists (Perel, Guralnik, Winch, Epstein) at Nick's request of 5 December 2026. It is not published until it has been reviewed.

## Building and checking

```sh
npm install           # verification tools only: Puppeteer, Lighthouse, pdf-lib
npm run build         # builds dist/ and PLACEHOLDERS.md
npm run serve         # serves dist/ at http://localhost:4173/, as GitHub Pages would
npm run verify        # every check, locally, then verification/REPORT.md
npm run verify:live   # every check against https://deepestrest.com/, plus DNS, HTTPS and redirects
node scripts/verify/pagespeed.mjs --live --browser-url=http://127.0.0.1:9222   # PageSpeed Insights, from a Chrome signed in to Google
node scripts/share-image.mjs   # remakes src/assets/img/share.jpg, the link-preview picture, after the photo or name changes
node scripts/verify/human-pass.mjs --live   # every page at every width at reading speed, captures to look at
```

The HTML check needs the W3C Nu HTML Checker unpacked into `.tools/vnu-runtime-image`: download `vnu.windows.zip`, `vnu.linux.zip` or `vnu.osx.zip` from https://github.com/validator/validator/releases. These builds need no Java.

`npm run verify:live` adds `live.mjs` (DNS, HTTPS, redirects, every live page identical to `dist/`), so a page changed since the daily job's last push reads as different. PageSpeed Insights is not part of `verify`: it runs Lighthouse on Google's servers, through a tab of its own in a Chrome signed in to Google (signed out it hits a shared quota), as a second opinion on Lighthouse here, which varies with this machine's load.

A DNS filter on the testing machine (a VPN's tracker blocker) can hide sites the checks need. `links.mjs` looks a host its resolver cannot find up again through public DNS (1.1.1.1, 8.8.8.8), and the report says which links needed that. Calendly's cookie banner follows the visitor's country, looked up at `geolocation.onetrust.com`; behind such a filter that lookup fails, the banner falls back to rules for elsewhere, and Google Analytics, the Meta Pixel and Segment load even when its optional cookies are declined (measured on 11 December 2026). So `calendly.mjs` gives Chrome the public-DNS address of each likely host the local resolver cannot find (`--host-resolver-rules`), records any host that still fails, and tries up to three fresh browsers to measure accepting the banner. The build stops if the measurement lists a service as loading whatever the answer without a description of what it collects. `calendly.mjs` also scrolls each control into view and lets the page settle before pressing it: pressed within milliseconds of a scroll, Chrome can deliver the press to Calendly's frame, where it sat before the scroll.

## Booking

The calendar is a Calendly account in Nick's name (Google sign-in), event "Free diagnostic session", https://calendly.com/nicholas-finnemore/free-diagnostic, with Calendly's default length (30 minutes), location (Google Meet) and hours (weekdays 9am to 5pm UK time); Notetaker is off.

- Calendly loads only after the visitor chooses it, remembered in localStorage under `deeprest-calendly-consent`. The header "Book a free session" button asks first, then opens Calendly's popup; the booking page has the inline calendar. Without JavaScript the button links to the booking page.
- Once chosen, the booking frame is 1,130px tall below 68rem and 760px above, matching Calendly's stacked and two-column layouts, so it never scrolls inside and nothing shifts as the calendar loads; before the choice it is only as tall as its message, with no empty band over 80px (`scripts/verify/layout.mjs`).
- Calendly books one session per booking, so the booking page explains how to book all five free sessions one at a time. After the choice, "Book another session" under the calendar reloads it, and Calendly's `calendly.event_scheduled` message marks a booking.
- Advert link tags (`utm_*`) are copied onto the site's own links and Calendly's by `site.js` and passed to Calendly's embed; nothing is stored. Calendly's own page, inside the frame, loads Meta's Pixel and other tools only if the visitor accepts Calendly's optional cookies; the privacy policy and cookie notice say so, naming each service through `src/lib/third-parties.mjs`, and the build stops on any host or stored item it cannot identify.

## Code map

- `src/pages/*.mjs`: one module per page (title, description, content); `src/pages/index.mjs` lists them in order. `not-found.mjs` is 404.html.
- `src/lib/layout.mjs`: head, header, footer and Calendly consent dialog; `src/lib/facts.mjs`: reads facts (`F.text`, `F.list`, `F.paras`, `F.plain`, `F.value`) and records where any placeholder appears; `src/lib/ui.mjs`: shared blocks (page head, rows, the closing row, booking steps, `inWords`); `src/lib/icons.mjs`: the one inline icon, the external-link mark.
- `src/assets/`: `css/site.css` (mobile first; breakpoints 30rem, 48rem, 60rem, 68rem), `js/site.js` (menu, Calendly loading), the self-hosted Source Serif 4 heading font (OFL), favicon and touch icon.
- `src/data/calendly-third-parties.json`: the outside hosts, cookies and stored items the booking calendar loaded, up to its details form, with Calendly's banner declined and accepted, when last measured locally (`scripts/verify/calendly.mjs`); `src/lib/third-parties.mjs` identifies and describes each.
- `src/lib/review-notes.mjs`: wording beyond Nick's own words that he should confirm, listed at the end of PLACEHOLDERS.md.
- The Content Security Policy is a meta tag built in `scripts/build.mjs`: a new outside resource must be allowed there, and the inline head script's hash is computed at build time.
- Links are relative, so the site works at any base path; 404.html links through a `<base>` taken from `site.url`.

## Publishing

Publishing is done by hand: Actions > **Publish to GitHub Pages** > Run workflow, on `main`. The workflow runs `npm run build:strict`, which refuses to build while any placeholder remains, and deploys `dist/` to GitHub Pages, which serves it on deepestrest.com (Settings > Pages: source GitHub Actions, custom domain deepestrest.com, HTTPS enforced).

The domain's DNS is on Nick's Cloudflare account, not proxied: the apex points at GitHub Pages' addresses and `www` at `nickfinn-bit.github.io`. Mail to hello@deepestrest.com is forwarded to Nick by Cloudflare Email Routing.
