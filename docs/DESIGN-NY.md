# The New York design for DeepRest

Nick asked on 5 December 2026 for deepestrest.com to be redesigned from the websites of "the four best, most famed psychotherapists in New York", as it "currently looks like AI slop". The four chosen were Esther Perel, Orna Guralnik, Guy Winch and Mark Epstein. The study of their sites (why each was chosen, captures, measurements) is kept off the public repository, in `.private/design-research/NY-PSYCHOTHERAPISTS.md`. This file sets out what the redesign takes from them and how each of the site's 9 pages carries it.

The redesign is built in `src/`, the site's only source. It has been live at https://deepestrest.com/ since 12 December 2026, with four alternative styles of it at /designs/ for Nick to choose from. On 13 December 2026 he chose the Esther Perel style: parchment, cream, blush and sage bands in one centred column, the light serif over Albert Sans, a floating white header, pill buttons, the portrait cut by an arc, and an indigo footer. It is live, laid over this design by `data-design="perel"` on every page (README, Designs); the sections below describe the design under it. Publishing is done by hand (README, Publishing). As with October's three designs (`DESIGN-VERSIONS.md`), it takes their craft only: type, proportion, colour, the order of things. Their words, images, logos and code are not used.

## About

description: The New York design for deepestrest.com: what it takes from the sites of Esther Perel, Orna Guralnik, Guy Winch and Mark Epstein, how each page carries it, and what it keeps unchanged.
aim: To record the design built in src/ for review, so a reviewer, and Nick, can check each choice against the study it came from and against the site's rules on facts.
numerical_result_summary: 9 pages redesigned; 8 traits from 4 sites; 0 facts added; 0 uppercase labels, 0 cards, 1 icon (the external-link mark) and 1 photograph; home page 89 words in all, 54 in its main part.

## What it takes from the four

| Trait shared by the four | How DeepRest carries it |
| --- | --- |
| The person first (Perel, Winch and Epstein open on a large photograph) | The home page opens on Nick's portrait, his LinkedIn picture, on a band of its own black (`#050607`, the backdrop's tone), with the statement beside it. On a phone the portrait runs edge to edge (as on Epstein's phone page). About opens on the same portrait beside his name. |
| The name is the mark | "DeepRest" set in Source Serif 4 is the header's only mark. The drawn logo is gone from header and footer; the favicon keeps the wave mark, recoloured to the new black and cream. |
| Few words | The home page is 89 words in all, header and footer included (their home pages: 96, 350, 393 and 896); the free-sessions offer appears once on each page, against 6 times on the old home page. Contact is 114 words, Mentoring 134. |
| One or two colours | The portrait's black for the header, the home band and the footer; parchment `#F4EFE8` (Perel's) for every page; near-black `#1D1C1A` text. Links are underlined in the text colour. No accent colour, gradient or decorative shape. |
| One display face, large and light, over a plain text face | Source Serif 4 at weight 300 to 350 for titles (up to 72px) and one statement per page, as Perel sets GT Sectra Book; Helvetica Neue or Arial for reading text and the interface, as on Epstein's site. No uppercase labels above headings. |
| Plain contact | The address set large in the serif under a plain label, one line on who reads it, a note on writing, then the free sessions and the booking page. No form. |
| Credentials in plain prose | His three figures are one sentence, not a grid of numbers: "Nick has mentored students and young adults for five years, with a 100% satisfaction rate across 23 clients." His background and approach are prose under plain headings. |
| No feature grids | Every page is a run of rows: a plain serif heading in its own column, the words beside it, a hairline above (Guralnik's rules, Winch's labelled practicalities). No icon cards, no shadowed cards, no circles behind step numbers. |

## The pages

- **Header and footer:** black, with the name in the serif, four plain links (Mentoring, About Nick, Questions, Contact; the current one underlined) and one outlined "Book a free session" button, which still asks before Calendly loads. Below 60rem the links fold into an underlined "Menu"; below 30rem the button reads "Book". The footer is the name, one line (left out below 30rem) and the address, one list of page links, and "Privacy" and "Cookies" beside © on the base line.
- **Home:** his name as the `h1` over his portrait on its own black, as Winch and Epstein set theirs, with one serif line under it and no button (the header's is the only one on the first screen). Every edge of the photograph that meets the black is faded: on phones it fades at the jacket and the name sits on the fade; from 60rem it takes the band's right side at 25rem, the 800px file's size on a 2x screen (it is LinkedIn's largest; LinkedIn's own original is 599px, so a larger original from Nick would let it grow again). From 60rem the line under the name sets one sentence to a line. Then "His record" as one large sentence with a link to About, and "Free sessions" with one button and a plain link. How he works is said once, on Mentoring.
- **Rows:** below 60rem a row's heading is a plain sans label so the words under it lead; from 60rem it is the serif label in its own column. The FAQ's questions and the booking page's headings stay in the serif.
- **Mentoring, About Nick, FAQ, Contact:** the title large and light, a serif lead, then rows. About is Epstein's form: portrait, name, one paragraph holding all eight facts, then "Free sessions". Mentoring's button sits in "Five free sessions to start". The FAQ shows every answer, with no accordion, and ends in the button and a link alone; it asks no question it cannot answer from his facts (session length and format are left to the calendar, inside "How do I book?").
- **Book a free session:** the consent message set as a row under one hairline, no box; once chosen, the calendar with no frame of its own, full-width on phones; then "Booking all five free sessions", numbered in the serif by the stylesheet; then "Changes and questions" as two labelled lines.
- **Link previews:** every page's sharing tags show `assets/img/share.jpg`, 1200 x 630: his name in the serif on the band's black with his portrait faded in on the right, made from the site's own font and photo by `scripts/share-image.mjs`.
- **Privacy policy, Cookie notice, 404:** the same type and rules; the contents list is a plain list beside a hairline, and the tables are ruled, not boxed.

## What stays as it was

- **Facts:** none added. Every page states only what it stated before, in the same words, through `F` from `site.config.json`; some passages were removed (the footer's offer line, the repeated booking steps on the home page), none written new. `npm run verify:facts` finds 0 invented facts and all eight of his facts on About.
- **Titles and claims:** Nick is shown as a mentor only, with no protected title and no clinical claim.
- **Booking:** unchanged in behaviour: Calendly loads only after the visitor chooses it; the frame's heights (1,130px, and 760px from 68rem) and the "Book another session" row are as before.
- **Caveats:** the crisis signposting and "mentoring is not therapy" lines stay off, as Nick ordered on 25 October 2026 until he writes his own (`scripts/verify/claims.mjs`, CAVEATS).
- **Fonts and code:** no new font, host or script; the Content Security Policy is unchanged.
