# Three designs for DeepRest

Nick judged the live site to look like "AI slop" and asked for three versions of the whole site, each based on the websites of the best psychologists in the world, to choose from. These are the three specs. Each draws on the craft of named sites from the study in `.private/design-research/` (`STUDY.md`, the captures, and `MEASUREMENTS.md`, git-ignored): their type, layout, colour, photography and copy length, never their words, images, logos or code.

Each version is built from its spec as the whole site (every page in `src/pages/`), on a branch of its own, and previewed at an unlinked `noindex` path on the live host, left out of the sitemap. The live pages stay as they are until he picks one.

## About

description: The specs for three designs of the whole DeepRest site (A Portrait, B Scholar, C Practice), each drawn from the sites of leading psychologists and practices, for Nick to choose from.
aim: To set what each version looks like and what all three keep in common (facts, photograph, fonts, CSP, booking, widths, checks), so each can be built on its own branch and previewed before he picks one.
numerical_result_summary: 3 designs; the build it measured has 22 uppercase labels, 59 inline icons, 9 shadowed cards and 50 buttons across 9 pages, and states the free-sessions offer 6 times on the home page.

## What reads as template work now

Measured on the current build (`dist/`, 9 pages):

- 22 small uppercase labels ("eyebrows"), one over nearly every heading;
- 59 inline icons, 9 bordered cards with soft shadows and 14px corners, and 50 buttons, mostly pill-shaped pairs (a filled one beside an outlined one);
- every section is the same text-left, card-right split, on alternating cream bands, with decorative concentric circles behind the first;
- the home page states the free-sessions offer 6 times and shows no photograph of Nick;
- the palette (teal `#1E5650` on cream `#FBF9F5`) and type (system sans, serif headings) carry no particular character.

The sites studied do the opposite. The person's face is on the first screen (Pinker, Duckworth, Perel's About, Brown's About, Santos), and one typographic statement carries the page. They use few words (Grant's home page has 120, Brown's 346), one signature colour or none, and a real hierarchy of sizes rather than a stack of equal blocks.

## Common to all three

- **Content:** the same pages (Home, Mentoring, About Nick, FAQ, Book a free session, Contact, Privacy, Cookies, 404) and the same facts, read through `F` from `site.config.json`.
  - His eight facts: grew up in Hong Kong; engaged with psychology and studied it; went to Imperial, where he continued studying it; going on to Cambridge to do an education and educational psychology degree; a practical approach, "what exercises can we do to create a tangible improvement week on week?"; five years mentoring students and young adults; a 100% satisfaction rate across 23 clients; the first five sessions free, as a diagnostic.
  - About Nick carries all eight in the wording the facts check matches (`HIS_FACTS` in `scripts/verify/facts.mjs`), whatever else the page shows. Large figures set as display type are in addition to those sentences, not instead of them.
  - Nothing beyond them. Never a protected title: "studied psychology" is a fact, a title is not. No testimonials. No caveat or crisis section until he writes his own.
  - Headlines and statements reuse wording he has already been asked to confirm ("Take back your time from tech"; "tech-addiction mentoring with Nick Finnemore"). Any new wording goes into `src/lib/review-notes.mjs`. None may match a retired claim in `scripts/verify/claims.mjs`: "mentoring for students", for example, is barred.
  - `npm run verify:facts` must stay at 8/8 on About, with 0 beyond his words, 0 protected titles and 0 retired claims.
- **Photograph:** his LinkedIn portrait is the only photograph, from `mentor.photo`: 800x800 and 400x400, unedited, alt text his name. Its backdrop is black: the edge tones measure `#020304` to `#060709`. Where it sits on a field (Versions A and C), the field is `#050607`; in Version B it is a plain square. If a seam shows where the curtain meets that field, a CSS `mask-image` fade of 3rem at the photo's sides hides it; the file is not edited. No stock photography, illustration or icon set stands in for content.
- **Sharpness:** the portrait is shown at most 400 CSS px wide, where the 800px file covers a 2x screen. The one exception is Version A's band at 60rem and wider, at up to 480px (1.67x). In A and C, where the screen is wider than the portrait, it is centred on a field of its own black.
- **Fonts:** at most two families, each a self-hosted variable `woff2` latin subset with its OFL licence beside it, as Source Serif 4 is now. The CSP allows no font host, and the display face is preloaded.
- **CSP:** `style-src` is `'self'` and Calendly's asset host, with no `'unsafe-inline'`. So no `style` attributes; states change through classes. No new outside host.
- **Booking:**
  - unchanged in behaviour: Calendly loads only after the visitor chooses it, and the choice is remembered under `deeprest-calendly-consent`;
  - the header button asks first, then opens the popup;
  - the booking page has the inline calendar, 1,130px tall below 68rem and 760px above, with no scroll inside and no shift;
  - Calendly switches from its stacked layout to two columns when its frame is about 1,000px wide. So at 68rem and wider the frame spans today's full 72rem container, at least 1,000px, in every version;
  - before the choice the frame is only as tall as its message;
  - after the choice, "Book another session" sits under the calendar;
  - no Meta Pixel and no other outside code.
- **Widths:** every page is designed and checked at 360, 390, 768, 1024, 1280, 1440 and 1920px, the widths of `scripts/verify/layout.mjs`. There is no horizontal scroll, and tap targets are at least 44px. Anything set "on one line" (a footer, a bar, a row of figures) may wrap or stack below 48rem.
- **Removed from every page:**
  - uppercase eyebrow labels;
  - icon-headed feature grids;
  - shadowed cards;
  - decorative shapes;
  - fade-in or slide-in reveals (a full-page capture of Laurie Santos's site showed blank bands where content waits for scrolling);
  - a filled-and-outlined button pair at every call to action.
- **Repetition:** the offer (the first five sessions free, as a diagnostic) is written out at most twice per page, once near the top and once at the end. A figure with its label (such as "5 free" over "the first sessions, as a diagnostic") counts as one of the two; button labels such as "Book a free session" are not counted.
- **Checks before he sees a version:** `npm run verify` passing at the preview, an independent reviewer's findings 0 left, and a Puppeteer pass that scrolls, at human speed on phone and desktop with screen captures, every page and part of the site the version touches, and no other.

## Version A — Portrait

*The person first, as on a respected author's About page: his portrait centred in a full-width black band that is the photo's own black, then on white one short serif statement, then calm prose.*

**Draws on**

| Site | What it lends |
| --- | --- |
| Brené Brown, About — https://brenebrown.com/about/ | A portrait shot against a dark backdrop, filling the full width as a near-black band; under it, on an off-white, a one-word welcome in Georgia 55px and a centred serif lead at 24/35px, about 71 characters to the line. Georgia throughout; 346 words on the home page. |
| Esther Perel, About — https://www.estherperel.com/about | A full-width portrait opening the About page; a serif heading of two words (GT Sectra 44px) over a narrow bio column (Albert Sans 18px, about 65 characters); a Contact page of 96 words. |
| Adam Grant — https://adamgrant.net/ | Restraint: 120 words on the home page; one large serif sentence (Suisse Works 43/53) over a grotesk body (Suisse Intl 22/37); black on white; no cards. |
| Lori Gottlieb, About — https://lorigottlieb.com/about/ | After the opening, one centred pull line at 35/42px with an italic turn. |

**Type**
- Display and reading face: Newsreader (OFL), variable, with optical sizes and italics.
  - Statement: 400 weight at the 72 optical size, `clamp(2.25rem, 1.5rem + 3vw, 4rem)`, line height 1.08, centred, at most two lines (a 22ch measure), with `text-wrap: balance` so no word is left alone on a line.
  - Lead: 1.5rem/1.45, centred, at most two lines on Home and three elsewhere.
  - Body: 1.1875rem/1.65, left-aligned in a 34rem column, about 65 characters.
- Interface: Instrument Sans (OFL) for the header, buttons, small print and the footer, at 0.9375rem, sentence case. No letter-spaced capitals anywhere.

**Colour**

| Role | Value | Contrast |
| --- | --- | --- |
| Page | white `#FFFFFF` | |
| Ink | `#1C1A17` | 17.36:1 on white |
| Muted text | `#5C574F` | 7.16:1 on white |
| Accent (links, the header button's outline, the page's filled button) | oxblood `#8A2D1F` | 8.48:1 on white; white on it 8.48:1 |
| Portrait band | `#050607` (the photo's backdrop) | |
| Rules | `#D8D1C6` | |

**Photograph:** the band holds only the portrait, with no text, button, border, corner or shadow. The band is exactly as tall as the photo, so it reads as the photograph widened to the edges.
- At 60rem and wider: a square of `min(30rem, 40svh)`, centred. With the header, the name, the statement, a two-line lead and the button, it must fit the first screen at 1280x720 and 1440x900, as `scripts/verify/layout.mjs` screenshots confirm.
- Below 60rem: `min(100%, 25rem)` wide, centred beyond that.
- Home and About open with the band, directly under the header.

**Layout**
- A 72rem frame. Prose sits in a single 34rem column; the statement and lead are centred above it.
- Header on white: "DeepRest" in Newsreader 1.375rem at left; Mentoring, About Nick, FAQ, Contact; then "Book a free session" as a rectangular button with 2px corners, outlined in the accent.
- Below 48rem the links fold into a menu button; the booking button stays.

**Pages**
- *Home*, in six parts:
  1. The band.
  2. On white, centred: "Nick Finnemore" in Instrument Sans 1rem; the statement, "Take back your time from tech" (two lines at 22ch); one lead sentence; the filled accent button.
  3. His record as one row of three, divided by hairlines, not cards: "100%" (satisfaction rate across 23 clients), "5 years" (mentoring students and young adults), "5 free" (the first sessions, as a diagnostic). Numerals in Newsreader 3.5rem over a label, in the 72rem frame. Side by side at 48rem and wider; below that the three stack, each with a hairline above.
  4. His approach: his question as a centred pull line in Newsreader italic, 2rem, at a 30rem measure, without quotation marks unless he confirms the wording is a quote.
  5. Background: two short paragraphs in the column.
  6. One closing line and the filled button.
- *About Nick:* the band; his name as the heading (Newsreader, the statement size); then Background, Mentoring and Approach as prose under plain serif subheads, carrying all eight facts.
- *Mentoring:* prose, with booking all five sessions as a numbered list whose numerals are set in Newsreader.
- *FAQ:* every question at the top as a list of links down the page; answers in full below, no accordion.
- *Book:* a short paragraph and the numbered list in the column. Then, in the full 72rem frame, the consent message or calendar on white within a 1px rule.
- *Contact:* the address in Newsreader 2rem and two sentences.
- *Privacy, Cookies:* the body face in the column, with plain numbered headings.
- *404:* the statement size, one line and two links.
- *Footer:* white, with a hairline above. The wordmark, page links in one line, the email address, Privacy and Cookies, wrapping below 48rem.

**Avoid:** a second accent colour, pill buttons, any text or button inside the black band, and any coloured section band.

## Version B — Scholar

*The quiet authority of a researcher's own site: text first, a sidebar with the portrait and the page list, the bio in a short and a long form, the figures set as data.*

**Draws on**

| Site | What it lends |
| --- | --- |
| Jonathan Haidt — https://jonathanhaidt.com/ | A fixed left sidebar on stone (`#FAF7F1`) beside a white page; a light grotesk display (Libre Franklin 300, 48/53); Source Serif 4 body at 18/31; section heads marked with an em dash; a 703-word bio page. |
| Steven Pinker, About — https://stevenpinker.com/biocv | The About page as "Short Bio", then "Long Bio", beside a left list of the site's sections. |
| Angela Duckworth — https://angeladuckworth.com/ | The record as a band of three large figures, each with a short label. |
| Adam Alter — https://adamalterauthor.com/ | The navigation held between hairlines in a quiet white frame; a 39-word contact page. |
| Central Health (Hong Kong) — https://www.centralhealth.com.hk/ | A serif wordmark over one short line of small spaced capitals, and a thin rule marking the current page in the menu. |

**Type**
- Reading face: Source Serif 4 (already self-hosted), 1.125rem/1.7 at a 40rem measure.
- Display and interface: Public Sans (OFL, drawn from Libre Franklin).
  - Statement: 300 weight, `clamp(2.25rem, 1.8rem + 1.8vw, 3rem)`.
  - Record figures: 300 weight, 3rem, tabular numerals.
  - Section heads: 600 weight, 1.0625rem, in sentence case, with an em dash before them drawn by CSS, not typed.
  - Sidebar and buttons: 0.9375rem.

**Colour**

| Role | Value | Contrast |
| --- | --- | --- |
| Page | `#FFFFFF` | |
| Sidebar | stone `#FAF7F1` | |
| Ink | `#1F1F1F` | 16.48:1 on white |
| Muted text | `#5E5E5E` | 6.48:1 on white; 6.06:1 on stone |
| Links, the current-page rule and the one filled button | ink blue `#1D4E89` | 8.39:1 on white; 7.85:1 on stone |
| Rules | `#E4DFD5` | |

**Photograph:**
- in the sidebar, a 10rem square from the 400px file;
- on About, a 20rem square beside the short bio at 48rem and wider;
- below 48rem, up to 20rem wide under the About heading.

**Layout**
- At 60rem and wider, an 18rem sidebar runs down the left: `position: sticky; top: 0; height: 100vh; overflow-y: auto`, so nothing is cut off on short screens. It holds:
  - the wordmark: "DeepRest" in Source Serif 4 600 over "Nick Finnemore" in Public Sans small spaced capitals, the only capitals on the site;
  - the portrait;
  - the page list between two hairlines, the current page marked by a 2px ink-blue rule at its left;
  - "Book a free session" as the one filled button, with 0 corners.
- The page column starts beside it at a 40rem measure.
- Below 60rem the sidebar becomes a top bar with a hairline below: the wordmark, the page links inline at 48rem and wider (in a menu button below 48rem), and a booking link. The current page is marked by the same rule, under it in the bar. Below 60rem the portrait appears only on About.
- *Book* uses the top bar at every width, with no sidebar. Beside an 18rem sidebar the calendar frame would be under 800px wide at 68rem, under Calendly's two-column width, so it would scroll inside a 760px frame.

**Pages**
- *Home:*
  - a statement in Public Sans light and a two-sentence introduction;
  - "Record", the band of three figures at every width. Each figure has its label below: "100%" (satisfaction rate across 23 clients), "5 years" (mentoring students and young adults), "5" (first sessions free, as a diagnostic). Side by side at 48rem and wider, stacked below.
  - "Approach", his question in the reading face at 1.375rem;
  - "Background", the short bio;
  - "Booking", how to book all five, one at a time, as an ordered list.
- *About Nick:*
  - "Short bio" in two sentences: his name, Hong Kong, psychology, Imperial and Cambridge;
  - "Long bio": the background sentences, then the five years of mentoring with the satisfaction rate, then the free first sessions, then his approach, all eight in the check's wording. Only his facts appear, so the long bio stays short.
- *Mentoring:* prose under em-dash heads.
- *FAQ:* questions in Public Sans 600, answers in the serif, all open.
- *Book:* the ordered list, then the consent message or calendar in the full 72rem frame.
- *Contact:* two sentences and the address.
- *Privacy, Cookies:* the long-text style of a paper, with numbered heads.
- *404:* the statement and the page list.
- *Footer:* one line under a hairline (© DeepRest, Privacy, Cookies and the address), wrapping below 48rem.

**Avoid:** coloured section bands, filled buttons other than the booking button, and any image except the portrait.

## Version C — Practice

*A modern practice with a colour of its own, taken from the name, night and first light. It is confident and warm, and booking is the obvious next step.*

**Draws on**

| Site | What it lends |
| --- | --- |
| Two Chairs — https://www.twochairs.com/ | A split first screen with a saturated colour field (`#F9C511`) beside a photograph, and a white button on the field. Also: serif headings (Feijoa 40/52), one turned by a single italic word; a large single figure ("97%") on white under a coloured top rule; "Book appointment" kept in the header; 4px corners. |
| Coa — https://www.joincoa.com/ | An announcement bar offering its free first class; the About page built from colour-block halves. |
| Good Inside — https://www.goodinside.com/ | A short reassurance line under the main button; a top bar with a booking link; an About page that opens by introducing the person by name, then three short paragraphs of about 65 characters a line. |
| The Chelsea Psychology Clinic — https://www.thechelseapsychologyclinic.com/ | A light (300) display weight set large on the first screen. A caution as well: 2,898 words and 202 uppercase labels on the home page. |
| OT&P Healthcare (Hong Kong) — https://www.otandp.com/ | Booking as a filled button both in the header and on the first screen. A caution as well: superlatives, an icon bar and a logo photograph. |
| Susan David — https://www.susandavid.com/ | One saturated ground with a single contrasting action colour. |

**Type**
- Display: Literata (OFL), variable, with optical sizes and italics, weight 300 to 500 at the 72 optical size.
  - Statement: 300 weight, `clamp(2.25rem, 1.5rem + 3vw, 3.75rem)`.
  - At most one italic word per headline.
- Body and interface: Hanken Grotesk (OFL), 1.125rem/1.6 body; buttons at 600 with 4px corners.

**Colour**

| Role | Value | Contrast |
| --- | --- | --- |
| Page | linen `#F7F3EA` | |
| First-light field (Home's first screen, the closing band, the figure panel's top rule) | dawn `#F2A65A` | night text on it 7.89:1; against the portrait black 10.02:1 |
| Booking buttons | night `#14213D`, linen text | linen on night 14.42:1; night against dawn 7.89:1, against linen 14.42:1 |
| Night panels (the bar, Contact, 404, footer) | night `#14213D` | linen-pale `#F3E9D8` on it 13.28:1; mist `#C9D1E0` on it 10.41:1 |
| Portrait block | `#050607` (the photo's backdrop) | |
| Ink | night `#14213D` | 14.42:1 on linen |
| Muted text | slate `#5A6170` | 5.61:1 on linen |
| Links on linen | rust `#9C4A12` | 5.57:1 on linen |
| Links on night | linen-pale `#F3E9D8`, underlined | 13.28:1 |

Dawn is never used for text, and is too light against linen (1.83:1) to mark anything but a large field or a rule.

**Signature:** a row of five squares, one per free session, drawn in CSS: filled squares in night, empty ones outlined in night at 2px (14.42:1 on linen), switched by class in the booking steps. They count sessions only. No caption or placement may suggest a schedule ("weekly", "week on week"), because how and when sessions are held is a dropped fact.

**Photograph:** Home's first screen at 60rem and wider is two colour blocks.
- The left half is dawn, with the statement in night Literata, one lead sentence, the night button and the reassurance line.
- The right half is the photo's own black, with the portrait at most 400px square at its centre.
- Below 60rem, the black block comes first (the portrait full width up to 400px), then the dawn block.
- About's first screen is the same split with linen in place of dawn.

**Layout**
- A one-line bar above the header, on night: the offer in linen-pale and an underlined "Book" link. It wraps below 48rem. It appears on Home, About, Contact and 404. Mentoring, FAQ and Book state the offer in their own text, and Privacy and Cookies are legal text, so these five leave it off.
- The header on linen: the wordmark in Literata, four links, and the night booking button. Below 48rem the links fold into a menu button; the booking button stays.
- Colour-block halves, as on Coa, for the first screen of Home and About only. The rest of each page is on linen in today's 72rem frame, with text at a 38rem measure.

**Pages**
- *Home:*
  1. The split first screen. The night button reads "Book your first free session". Beneath it is the reassurance line, a fact already on the site: "You only need your name and email address to book."
  2. The figure panel: "100%" in Literata at `clamp(4.5rem, 3rem + 6vw, 7rem)` with "satisfaction rate across 23 clients", on white with a 6px dawn top rule. Beside it, "5 years mentoring students and young adults"; stacked below 48rem.
  3. Booking all five, as three steps beside the five squares.
  4. His approach: his question in Literata 2rem on linen.
  5. Background, with a link to About.
  6. A closing dawn band with the night button.
  The offer is written out once, in the bar; button labels are not counted, and the steps say how to book without restating it.
- *About Nick:* colour-block halves (the portrait on its own black; his name and background on linen), then his approach and mentoring record, all eight facts in the check's wording. Third person, as now. A first-person opening, as on Good Inside, only if he writes or approves it.
- *Mentoring:* prose and the five squares.
- *FAQ:* `details` and `summary` with Literata questions and a plus sign drawn in CSS. All answers stay in the HTML for search, and `site.js` opens every `details` on `beforeprint` so they print.
- *Book:* the five squares and steps. Then, in the full 72rem frame, the consent message or calendar on white.
- *Contact:* the address large, on night, in linen-pale.
- *Privacy, Cookies:* plain long text on linen.
- *404:* a night panel with one line and a linen-pale link home, plus the header's booking button.
- *Footer:* night, with the wordmark, the page list in two short columns, the address, Privacy and Cookies, all in linen-pale and mist.

**Avoid:** more than one filled button in the page on any screen besides the header's; dawn as text or as small marks on linen.

## How the three differ

| | A — Portrait | B — Scholar | C — Practice |
| --- | --- | --- | --- |
| First screen | His portrait centred in a full-width black band; the statement centred on white below | Text first; portrait small in the sidebar | A dawn field with the statement, beside his portrait on its own black |
| Type | Newsreader + Instrument Sans | Source Serif 4 + Public Sans light | Literata + Hanken Grotesk |
| Colour | White, ink, oxblood, the black band | White, stone, ink blue | Linen, dawn, night |
| His record | One row of three divided by hairlines | A band of three figures on Home | One large figure on a panel, plus the five squares |
| Booking | Outlined header button, one filled oxblood button in the page | One filled ink-blue button, in the sidebar | Night buttons in the header and on dawn; a bar with a link |
| Nearest studied sites | Brown, Perel, Grant, Gottlieb | Haidt, Pinker, Duckworth, Alter, Central Health | Two Chairs, Coa, Good Inside, Chelsea, OT&P, Susan David |
