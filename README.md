# DeepRest website

The website of DeepRest, Nick Finnemore's tech-addiction mentoring practice for students and young adults, live at **https://deepestrest.com/**. Eight pages plus an error page; sessions are booked through Calendly, whose calendar loads only after the visitor agrees to its cookies. It is a static site, built by a small Node script with no dependencies and published to GitHub Pages.

## About

description: How the DeepRest website is built, checked and published, where its words, facts and design specs are kept, and how Nick's edits in the Google Doc reach the live site.
aim: To let anyone working on the site build, verify and publish it without breaking its rules on facts, titles and claims.
numerical_result_summary: 9 pages (8 plus an error page); 99 blocks of words in site.copy.json, edited in 1 Google Doc; 3 devDependencies, all for checking; 2 design documents.

## Facts

Every fact the site states is recorded in `site.config.json`, with where it came from under `_sources`; the words that state them are in `site.copy.json` (Website text, below). Facts that are not known are left off the pages and listed under `_dropped`; `npm run build` copies that list, and the wording Nick should check, into [PLACEHOLDERS.md](PLACEHOLDERS.md).

Nick is a mentor: the site never calls him a psychologist, therapist or counsellor, uses no HCPC or BPS title, and makes no clinical claim. That he studied psychology is a fact, not a title: "psychology" may appear only in the phrases of his background as he gave it. `npm run verify:facts` checks every page for these, for any detail of his background beyond his own words, and for any figure without a recorded source.

## Website text

Every word the pages show is in `site.copy.json`, page by page; the page modules hold only the structure. The privacy policy and cookie notice are the exceptions: their words stay in `privacy.mjs` and `cookies.mjs`, written from the measured services.

Nick edits the words in the Google Doc "DeepRest website text", in the DeepestRest folder of his own Google Drive. It has one table per page: where each piece sits on the left, the words on the right. The Doc's id, its folder and the path of the Google token (his account, Drive and Docs scopes) are in `.private/copy-doc.json`, which is not published. `scripts/copy-doc.mjs` compares each block three ways: the Doc, `site.copy.json`, and the words as last synced. A block he did not change keeps its markup exactly. A changed block is rebuilt from the Doc: links to deepestrest.com become the site's own links, and straight quotes become curly. The old block's non-breaking spaces, no-wrap spans and link classes are kept where their words survive.

When he asks to push the website text:

```sh
node scripts/copy-doc.mjs status    # what he changed, block by block (changes nothing)
node scripts/copy-doc.mjs pull      # writes his edits into site.copy.json
npm run build
node scripts/verify/facts.mjs; node scripts/verify/typography.mjs; node scripts/verify/validate.mjs; node scripts/verify/links.mjs; node scripts/verify/publish-ready.mjs
node scripts/publish-web.mjs --message="Website text from Nick's Doc"   # Publishing, below
node scripts/copy-doc.mjs write     # the Doc shows the words as published (curly quotes and the like)
```

- His words are his own: publish them as he wrote them. If the facts check flags a figure he changed, record it in `site.config.json` with the Doc and the date as its source. If it flags a protected title or a clinical claim, ask him before publishing.
- A block that takes one line or one paragraph refuses more; `pull` reports it, and the rest are still pulled. A block holding suggested changes not yet accepted or rejected, or a chip (person, date, link), is reported and not read. So are words typed outside the tables, and a changed label or page heading.
- To change words yourself, edit `site.copy.json`, then run `copy-doc.mjs write` so the Doc shows them. `write` refuses while the Doc holds edits not yet pulled, conflicts or problems, as rewriting would lose them. `--force` overrides that.
- The build stops on a key the pages ask for that the file lacks, and on any block no page shows.
- New sections or pages, the layout, the photograph, the email address and the booking link are changed in the code and `site.config.json`, not in the Doc.

## Designs

[docs/DESIGN-VERSIONS.md](docs/DESIGN-VERSIONS.md) sets out three designs for the whole site, each drawn from the sites of leading psychologists and practices, for Nick to choose from. Each is built on a branch of its own and previewed at an unlinked `noindex` path; the live pages stay as they are until he picks one.

[docs/DESIGN-NY.md](docs/DESIGN-NY.md) is the design built in `src/`, drawn from the sites of four famed New York psychotherapists (Perel, Guralnik, Winch, Epstein) at Nick's request of 5 December 2026. Of its four studies at /designs/, Nick chose the Esther Perel style on 13 December 2026. It is live, laid over the New York design by `data-design="perel"` on every page, with its rules at the end of `site.css` and its sans, Albert Sans (OFL), in `src/assets/fonts/`.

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

- `site.copy.json`: every word of the pages, read through `src/lib/copy.mjs` (`C(key)` one paragraph, `C.text`, `C.plain`, `C.paras`; `@slug` links resolved per page; external links get their icon). `scripts/copy-doc.mjs`: the Google Doc (Website text).
- `src/pages/*.mjs`: one module per page (structure; its words from `site.copy.json`); `src/pages/index.mjs` lists them in order. `not-found.mjs` is 404.html.
- `src/lib/layout.mjs`: head, header, footer and Calendly consent dialog; `src/lib/facts.mjs`: reads facts (`F.text`, `F.list`, `F.paras`, `F.plain`, `F.value`) and records where any placeholder appears; `src/lib/ui.mjs`: shared blocks (page head, rows, the closing row, booking steps, `inWords`); `src/lib/icons.mjs`: the one inline icon, the external-link mark.
- `src/assets/`: `css/site.css` (mobile first; breakpoints 30rem, 48rem, 60rem, 68rem; the Perel layer at the end), `js/site.js` (menu, Calendly loading), the self-hosted Source Serif 4 heading font and Albert Sans text font (both OFL), favicon and touch icon.
- `src/data/calendly-third-parties.json`: the outside hosts, cookies and stored items the booking calendar loaded, up to its details form, with Calendly's banner declined and accepted, when last measured locally (`scripts/verify/calendly.mjs`); `src/lib/third-parties.mjs` identifies and describes each.
- `src/lib/review-notes.mjs`: wording beyond Nick's own words that he should confirm, listed at the end of PLACEHOLDERS.md.
- The Content Security Policy is a meta tag built in `scripts/build.mjs`: a new outside resource must be allowed there, and the inline head script's hash is computed at build time.
- Links are relative, so the site works at any base path; 404.html links through a `<base>` taken from `site.url`.

## Publishing

Publishing is done by hand: Actions > **Publish to GitHub Pages** > Run workflow, on `main`. The workflow runs `npm run build:strict`, which refuses to build while any placeholder remains, and deploys `dist/` to GitHub Pages, which serves it on deepestrest.com (Settings > Pages: source GitHub Actions, custom domain deepestrest.com, HTTPS enforced).

From the laptop, which does not use git, `node scripts/publish-web.mjs` does it all. It uploads every file that differs from `main`, one commit per folder, through GitHub's "Upload files" page in the owner's Chrome signed in to GitHub (port 9222). It then runs the workflow there, waits for it, and checks the live pages against `dist/` with `live.mjs`. `--dry-run` lists what differs, and `verification/` goes up only with `--with-verification`. Files on GitHub that are not here are listed, never deleted. Signing in to GitHub is the owner's step.

The domain's DNS is on Nick's Cloudflare account, not proxied: the apex points at GitHub Pages' addresses and `www` at `nickfinn-bit.github.io`. Mail to hello@deepestrest.com is forwarded to Nick by Cloudflare Email Routing.
