// The words the site, and any advert for it, must never use: protected professional titles
// and clinical or medical claims. Shared by facts.mjs and any script that checks other text.

// Titles that are protected in the UK, or that would present Nick as a clinician:
// the HCPC's protected titles, the BPS's grades and "psychologist", "therapist" and
// "counsellor" in every form. None may appear anywhere on the site. "Psychology" is the
// subject he studied, one of his facts: it may appear only in the phrases of his background
// (STUDIED), and findClaims counts it anywhere else as a title.
export const PROTECTED = [
  /psycholog(?!y\b)/i, // psychologist, psychological, educational psychologist and every HCPC psychologist title
  /psychotherap/i,
  /therapist/i, // arts, drama, music, occupational, speech and language therapist; psychotherapist
  /counsel+or/i,
  /\bcounsel+ing\b/i,
  /psychiatr/i,
  /\bHCPC\b|Health and Care Professions Council/i,
  /\bBPS\b|British Psychological Society|\bCPsychol\b|\b[AM]?F?BPsS\b|\bchartered\b/i,
  /\b(dietitian|physiotherapist|paramedic|radiographer|podiatrist|chiropodist|orthoptist|prosthetist|orthotist|biomedical scientist|clinical scientist|hearing aid dispenser|operating department practitioner|social worker|nurse|doctor)\b/i,
  /\bDr\.?\s/,
];

// Words that would make a clinical or medical claim about what mentoring does.
// "diagnostic" is Nick's own word for the free sessions; the medical "diagnose" and
// "diagnosis" are not used.
export const CLINICAL = [/\bclinic(al|ian|s)?\b/i, /\bcur(e|es|ed|ing)\b/i, /\btreat(s|ed|ing|ment|ments)?\b/i, /\bpatients?\b/i, /\bdiagnos(e|es|ed|is|ing)\b/i, /\bprescri/i, /\bdisorder/i, /\bsymptom/i];

// The only phrases "psychology" may appear in: the subject Nick studied, in his own words
// ("he engaged with psychology and studied it"; "an education and educational psychology degree").
export const STUDIED = [/\bengaged with psychology and studied it\b/i, /\bstudied psychology\b/i, /\ban education and educational psychology degree\b/i];

const everyMatch = (re) => new RegExp(re.source, `${re.flags.replace('g', '')}g`);

// Every match of the lists in a piece of text, with 40 characters either side. "Psychology" is
// looked for in the text with the phrases of his background blanked out, so only a use outside
// them counts.
export function findClaims(text) {
  const find = (list, t = text) => list.flatMap((re) => [...t.matchAll(everyMatch(re))].map((m) => text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim()));
  const rest = STUDIED.reduce((t, re) => t.replace(everyMatch(re), (s) => ' '.repeat(s.length)), text);
  return { protectedTitles: [...find(PROTECTED), ...find([/psychology/i], rest)], clinicalClaims: find(CLINICAL) };
}

// Details of Nick's background that he has not given, in the forms a writer might add them to
// his own words (he grew up in Hong Kong; studied psychology, and continued at Imperial; is going
// on to Cambridge to do an education and educational psychology degree). None may appear: no
// course title, college, year or grade beyond his (years are figures, which the facts check
// already holds to its verified list).
export const BEYOND = [
  { claim: 'A course title or degree name', re: /\b(BSc|BA|MSc|MA|MEd|MPhil|PhD|DPhil|PsyD|EdD|PGCE|Tripos)\b|\bbachelor|\bmaster['’]?s\b|\bdoctora(te|l)\b|\bdegree in\b/ },
  { claim: 'A grade or class of degree', re: /\bfirst[- ]class\b|\b[12]:[12]\b|\bdistinction\b|\bhonours\b|\bwith merit\b/i },
  {
    claim: 'A college, faculty or department',
    re: /\b(Christ['’]s|Churchill|Clare|Corpus Christi|Darwin|Downing|Emmanuel|Fitzwilliam|Girton|Gonville|Caius|Homerton|Hughes Hall|Jesus|King['’]s|Lucy Cavendish|Magdalene|Murray Edwards|Newnham|Pembroke|Peterhouse|Queens['’]|Robinson|St Catharine['’]s|St Edmund['’]s|St John['’]s|Selwyn|Sidney Sussex|Trinity|Wolfson) College\b|\bHomerton\b|\bfaculty\b|\bdepartment of\b/i,
  },
  { claim: 'His studies in another tense or form', re: /\b(graduated|graduate|alumn(us|a|i)|studies at|is studying|studying at|student at|studied at|offer from|accepted (at|to|by)|admitted to)\b|\bat Cambridge\b|\bCambridge (student|graduate|alumn)/i },
  // Worded as a person's credential, so the privacy policy's "certified US organisations" is not one.
  { claim: 'A qualification, registration or training', re: /\b(qualified|accredited|certified|licensed) (as|in|to|mentor|coach|practitioner)\b|\bqualifications?\b|\baccreditation\b|\bcertificate (in|of)\b|\btrained (as|in)\b|\btraining in\b|\bregistered (with|as)\b/i },
  { claim: 'Where he was born, his nationality or his languages', re: /\bborn\b|\bnationality\b|\bCantonese\b|\bMandarin\b|\bbilingual\b/i },
  { claim: 'Another university or school', re: /\b(Oxford|LSE|UCL|Harvard|Stanford|Yale|Princeton|University of|school of)\b/i },
];

// Every detail beyond his background in a piece of text, with 40 characters either side.
export function findBeyond(text) {
  return BEYOND.flatMap((b) => [...text.matchAll(everyMatch(b.re))].map((m) => ({ claim: b.claim, words: text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim() })));
}

// The caveats Nick took off every page by his order of 25 October 2026, until he writes his
// own: the urgent-help signposting (999, NHS 111, Samaritans 116 123, "not an emergency service")
// and every "mentoring is not therapy" line. Counted on every page and reported, not failed,
// so his own caveats can return; the privacy and cookie pages' legal text matches none of them.
export const CAVEATS = [
  /\bSamaritans\b/i,
  /\bNHS\b/,
  /\b999\b/,
  /\b116 ?123\b/,
  /\bA&E\b/,
  /\bemergenc(y|ies)\b/i,
  /\burgent(ly)?\b/i,
  /\btherapy\b/i,
  /\bmedical care\b/i,
  /\bhealth professional\b/i,
  /\bGP\b/,
];

export function findCaveats(text) {
  return CAVEATS.flatMap((re) => [...text.matchAll(everyMatch(re))].map((m) => text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim()));
}

// Claims the site made beyond Nick's facts (then three: five years mentoring students and young
// adults; a 100% satisfaction rate across 23 clients; the first five sessions free, as a
// diagnostic), found when every page was read against them, each with where it was and what
// replaces it now. The pattern matches the claim in any wording close to the one removed, and in
// the rewordings most likely to bring it back: none may come back. A pattern marked "in one
// sentence" looks only within a sentence, which ends at a full stop, question or exclamation
// mark, or the end of a block. Entries 10 and 11 are privacy statements that measuring the
// booking calendar showed to be untrue. "booking calendar" is the description of Nick's
// Calendly event, shown inside the calendar on the booking page and in the popup on every page.
// A place's third item is the day it was found; those without one were retired in commit
// 3d3382e (23 October 2026).
export const RETIRED = [
  {
    claim: 'That Nick got clients out of tech addiction',
    found: [
      ['home', 'For five years he has mentored students and young adults through tech addiction, and helped them out of it.'],
      ['home', 'he has seen many people go through tech addiction, and has been able to help them get out of it.'],
      ['about', 'For five years, Nick has helped students and young adults get out of tech addiction.'],
      ['about', 'It has meant seeing many people go through tech addiction, and being able to help them get out of it.'],
      ['mentoring', 'has seen many people go through tech addiction and come out of it.'],
      ['mentoring', 'someone on your side, who has helped others through the same thing.'],
    ],
    fix: 'Each says only that he has mentored students and young adults for five years.',
    re: /\bout of (it|tech)|\b(has|have|had|been able to) help(ed)?\b|\bhelp(ed)? (them|others|students|young)\b|\bseen many people\b|\bthrough the same thing\b|\b(overcome|overcame|overcoming|beat|beating)\b|\b(get|gets|got|getting|helping|helps) (them|people|clients|students|others|young people|young adults) (out|off|free|back|over)\b|\bsuccess(es|ful|fully)?\b|\brecover(y|ed|ing)?\b/i,
  },
  {
    claim: 'That his five years of mentoring were for tech addiction',
    found: [
      ['home', 'he has mentored students and young adults through tech addiction'],
      ['about', 'Nick Finnemore has mentored students and young adults through tech addiction for five years (description)'],
      ['home', 'Tech-addiction mentoring with Nick Finnemore: five years mentoring students and young adults, a 100% satisfaction rate across 23 clients, and your first five sessions free. (description)', '27 October 2026'],
      ['mentoring', 'Tech-addiction mentoring with Nick Finnemore, who has mentored students and young adults for five years. (description)', '27 October 2026'],
    ],
    fix: '“has mentored students and young adults for five years”, in a sentence of its own; DeepRest is described separately as his tech-addiction mentoring practice.',
    // Tech addiction and his five years in one sentence.
    re: /\bthrough tech addiction\b|\btech[- ]addiction\b[^.!?\n]*\b(five|5) years\b|\b(five|5) years\b[^.!?\n]*\btech[- ]addiction\b/i,
  },
  {
    claim: 'That he has mentored 23 clients in all',
    found: [
      ['home', 'Clients mentored: 23 (figures panel)'],
      ['about', 'Clients mentored: 23 (figures panel)'],
      ['home', 'A 100% satisfaction rate across the 23 clients Nick has mentored.'],
      ['about', 'Across the 23 clients he has mentored, Nick’s satisfaction rate is 100%.'],
    ],
    fix: 'The figure is given only as he gave it: “Satisfaction rate across 23 clients: 100%”.',
    re: /\bclients mentored\b|\bclients (Nick|he) (has )?mentored\b|\bmentored (23|twenty-three)\b|\b(23|twenty-three) (people|students|young people|young adults) (mentored|helped)\b|\bworked with (23|twenty-three)\b/i,
  },
  {
    claim: 'That he is young, and that being young is an advantage',
    found: [
      ['home', 'Young, and that’s the advantage (heading)'],
      ['home', 'He is young, and that has played to his advantage'],
      ['about', 'He is young, and that has played to his advantage.'],
    ],
    fix: 'Heading “Five years of mentoring”, over his three figures.',
    re: /\bhe is young\b|\byoung, and\b|\badvantage\b|\bbeing young\b|\b(his|Nick’s|Nick's) (youth|age)\b|\bclose (to you )?in age\b/i,
  },
  {
    claim: 'Who the practice is for',
    found: [
      ['home', 'Mentoring for students and young adults who want to break free from tech addiction (description)'],
      ['mentoring', 'One-to-one mentoring for students and young adults who want to break free from tech addiction (description and lead)'],
      ['mentoring', 'Who it’s for: DeepRest is for students and young adults who feel that their phone, games or time online have taken over more of their life than they would like'],
      ['about', 'set up to offer that mentoring to students and young adults who feel that tech has too much of a hold on them.'],
      ['faq', 'Who is DeepRest for? Students and young adults who feel that tech has too much of a hold on them'],
      ['faq', 'Answers to common questions … who it is for (description)'],
      ['footer', 'Tech-addiction mentoring for students and young adults, with Nick Finnemore.'],
      ['booking calendar', 'DeepRest mentoring with Nick Finnemore, for students and young adults who want to get on top of their tech use.', '27 October 2026'],
    ],
    fix: 'Removed. The pages say whom he has mentored (students and young adults, for five years), not whom DeepRest is for; the footer reads “Tech-addiction mentoring with Nick Finnemore.” The Calendly event’s description now reads “DeepRest mentoring with Nick Finnemore. Your first five sessions are free, as a diagnostic. Book one session at a time here.”',
    re: /\bbreak free\b|\btaken over\b|\bhold on (them|you)\b|\bwho (it is|it’s|it's|DeepRest is) for\b|\bwho is DeepRest for\b|\bmentoring for students\b|\bfor (students|young adults|young people|teenagers|anyone|people) (and|who|wanting|struggling)\b|\bwho want to\b|\bget on top of\b|\btheir tech use\b/i,
  },
  {
    claim: 'How sessions are held, and what mentoring is like',
    found: [
      ['home', 'Mentoring is practical, one-to-one support from someone on your side.'],
      ['mentoring', 'Mentoring is practical, one-to-one support from someone on your side'],
      ['mentoring', 'One-to-one mentoring for students and young adults (lead)'],
      ['faq', 'No. Mentoring is practical, one-to-one support.'],
      ['contact', 'There will be time to talk when you meet.', '27 October 2026'],
    ],
    fix: 'Removed. How sessions are held is listed under _dropped in site.config.json; the pages give only his approach, in his words: “His approach has always been practical: what exercises can we do to create a tangible improvement week on week?” The contact page’s line about talking when you meet is removed.',
    re: /\bone-to-one\b|\bon your side\b|\bpractical(,)? (one-to-one )?support\b|\btime to talk\b|\bwhen you meet\b/i,
  },
  {
    claim: 'What the five free diagnostic sessions cover',
    found: [
      ['home', 'With Nick, you look at how tech fits into your days, what it is costing you and what you would like to change, and you find out whether mentoring is right for you.'],
      ['home', 'Over your first five sessions, which are free, you and Nick build a clear picture of your tech habits and what you want to change.'],
      ['mentoring', 'a chance to understand your tech habits and what you want to change, and to see whether mentoring with Nick suits you.'],
      ['mentoring', 'Over your first five sessions, you and Nick look at how tech fits into your days, what it is costing you and what you would like to change.'],
      ['faq', 'so that you and Nick can understand your situation and decide whether mentoring is right for you.'],
    ],
    fix: '“Your first five sessions are free, as a diagnostic. There is nothing to pay for them.” What the diagnostic covers is listed under _dropped.',
    re: /\bhow tech fits\b|\bwhat it is costing you\b|\bclear picture\b|\bunderstand your (tech habits|situation)\b|\bfind out whether\b|\bwhether mentoring with Nick suits you\b|\bwhat you (want|would like) to change\b|\b(look|looks|looking) at (how|your|what)\b|\b(explore|assess|work out|map out) (how|your|what)\b|\bthe diagnostic (covers|looks at|explores|is about|helps)\b/i,
  },
  {
    claim: 'What happens after the five free sessions',
    found: [
      ['home', 'After the five free sessions, you decide together whether to carry on. There is no obligation to continue.'],
      ['mentoring', 'There is nothing to pay for them, and no obligation to continue afterwards.'],
      ['mentoring', 'When the five free sessions are over, you decide together whether to carry on. It is your choice.'],
      ['faq', 'What happens after the five free sessions? You and Nick decide together whether to carry on. There is no obligation to continue.'],
    ],
    fix: 'Removed; listed under _dropped until Nick says what happens after the five free sessions.',
    re: /\bdecide together\b|\bno obligation\b|\bit is your choice\b|\bafter the five free sessions\b|\bcarry on\b|\bafter (the|your) (first )?(five|5)( free)? sessions\b|\bno (commitment|pressure)\b|\bpaid sessions?\b|\bonce the free sessions\b/i,
  },
  {
    claim: 'His professional background',
    found: [
      ['about', 'He is not a medical or mental health professional'],
      ['faq', 'Nick is not a medical or mental health professional.'],
    ],
    fix: 'Removed. His background is given only in his own words (Hong Kong; psychology; Imperial; going on to Cambridge), and BEYOND bars any detail he has not given.',
    re: /\bmental health professional\b|\b(qualified|qualifications?|accredited|accreditation|trained (in|as)|training in|degree in|years of experience)\b/i,
  },
  {
    claim: 'That no Meta code can reach a visitor through the site',
    found: [
      ['privacy', 'The website has no Meta code, such as Meta’s Pixel, and sends Meta nothing about your visit or your booking.'],
      ['cookies', 'The website has no Meta code, such as Meta’s Pixel, so Meta sets no cookies through it.'],
    ],
    fix: 'The site’s own pages have no Meta code; Calendly’s page loads Meta’s code only if the visitor accepts Calendly’s optional cookies, as both pages now say.',
    re: /\bMeta sets no cookies\b|\bThe website has no Meta code\b|(?<!own pages have )\bno Meta (code|Pixel)\b/i,
  },
  {
    claim: 'That the booking calendar’s cookies all come from Calendly',
    found: [
      ['cookies', 'Cookies are set only if you choose to load the booking calendar, and they come from Calendly.'],
      ['cookies', 'Once it is loaded, your browser connects to Calendly, which sets its own cookies.'],
      ['privacy', 'If you choose to load the booking calendar, Calendly collects information about your device and sets cookies'],
      ['faq', 'The calendar is provided by Calendly, and loads only once you agree to it, because Calendly sets its own cookies.', '27 October 2026'],
    ],
    fix: 'Each page names every service the calendar loads, as measured: Calendly, Cloudflare, OneTrust, Stripe, Google reCAPTCHA and Airbrake, and those that load only if Calendly’s optional cookies are accepted. The FAQ now says, as the booking page and the booking dialog do, that “Calendly then sets cookies on your device and connects to services it uses, such as Google reCAPTCHA and Stripe”.',
    // Calendly alone as the source of the cookies: "its own cookies", "Calendly’s cookies",
    // "they come from Calendly", "Calendly sets cookies" not followed by the other services.
    re: /\bthey come from Calendly\.|\bconnects to Calendly, which sets its own cookies\b|\bCalendly collects information about your device and sets cookies\b|\bsets? its own cookies\b|\bcookies[^.!?\n]{0,60}\bcome (only )?from Calendly\b(?! and)|\bCalendly(’s|'s)( own)? cookies\b|\bCalendly( then)? (sets|uses|places|stores) (its )?cookies\b(?! on your device and connects)|\bcookies (set )?(only )?by Calendly\b(?! and)/i,
  },
  {
    claim: 'Where sessions happen',
    found: [
      ['privacy', 'Calendly adds the booking to Nick’s Google Calendar, and creates the Google Meet video call link for the session, which Google provides.', '27 October 2026'],
      ['privacy', 'Google LLC, which provides Nick’s calendar and email, and the Google Meet video calls.', '27 October 2026'],
    ],
    fix: 'The booking flow does not name where sessions happen: on the calendar and the details form, Calendly shows only “Web conferencing details provided upon confirmation.” (calendly.mjs records it). The privacy policy now refers to “the web-conferencing service whose details come with your booking confirmation”; where sessions happen is listed under _dropped.',
    re: /\bGoogle Meet\b|\bZoom\b|\bMicrosoft Teams\b|\bvideo calls?\b|\bin person\b|\bface[- ]to[- ]face\b|\bonline sessions?\b/i,
  },
  {
    claim: 'That visitors commonly ask these questions',
    found: [['faq', 'Answers to common questions about mentoring at DeepRest: the five free sessions, booking all five, cancelling and urgent help. (description)', '27 October 2026']],
    fix: '“Answers to questions about mentoring at DeepRest”.',
    re: /\bcommon(ly asked)? questions\b|\bfrequently asked\b|\bpeople (often|usually) ask\b/i,
  },
];

// Every retired claim that appears in a piece of text, with 40 characters either side.
export function findRetired(text) {
  return RETIRED.flatMap((r) =>
    [...text.matchAll(new RegExp(r.re.source, `${r.re.flags.replace('g', '')}g`))].map((m) => ({
      claim: r.claim,
      words: text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim(),
    })),
  );
}
