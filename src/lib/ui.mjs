// Small building blocks shared by the pages.
import { icons } from './icons.mjs';

// Small whole numbers as words, for running text: 5 -> "five".
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const inWords = (n) => WORDS[n] ?? String(n);
export const capitalise = (s) => s.replace(/^./, (c) => c.toUpperCase());

// A page's opening: the title large and light, and a lead. No label above it.
export const pageHead = ({ title, lead }) => `
<div class="page-head">
  <div class="container">
    <h1>${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
  </div>
</div>`;

// An external link, marked as such for every reader. Its last word and the icon stay on one
// line, so the icon never starts a line on its own.
export const ext = (url, text) => {
  const i = text.lastIndexOf(' ');
  return `<a href="${url}" rel="noopener">${text.slice(0, i + 1)}<span class="nowrap">${text.slice(i + 1)}${icons.external}</span><span class="visually-hidden"> (external site)</span></a>`;
};

// A date such as "27 October 2026" that never breaks between the day and the month.
export const keepDate = (date) => date.replace(/^(\d{1,2}) /, '$1&nbsp;');

export const notice = (kind, title, body) => `
<div class="notice notice-${kind}">
  <p class="notice-title">${title}</p>
  ${body}
</div>`;

// A row: a plain heading in its own column, the words beside it, a hairline above.
// `anchor` gives the section an id that other pages link to.
export const row = ({ id, title, body, className = '', anchor = '' }) => `
<section class="row${className ? ` ${className}` : ''}"${anchor ? ` id="${anchor}"` : ''} aria-labelledby="${id}">
  <h2 id="${id}">${title}</h2>
  <div class="row-body">
    ${body}
  </div>
</section>`;

// His background and his approach, in his own words, with only the words that join them.
// He gave his tense ("is going on to Cambridge"); no course title, college, year or grade is added.
export const background = ({ F }) => {
  const b = (k) => F.text(`mentor.background.${k}`);
  return `${F.text('mentor.firstName')} grew up in ${b('grewUp')}. He engaged with ${b('subject')} and studied it, and went to ${b('university')}, where he continued studying it. He is going on to ${b('nextUniversity')} to do ${b('nextDegree')}.`;
};

export const approach = ({ F }) =>
  `His approach has always been ${F.text('mentor.background.approach')}: ${F.text('mentor.background.approachQuestion')}`;

// His LinkedIn profile picture, at LinkedIn's 400 and 800 pixel sizes.
export const portrait = ({ F, asset }, { className = 'portrait', sizes = '(min-width: 48rem) 25rem, 100vw', eager = false } = {}) =>
  `<img class="${className}" src="${asset(F.value('mentor.photo.src'))}" srcset="${asset(F.value('mentor.photo.srcSmall'))} ${F.value('mentor.photo.smallWidth')}w, ${asset(F.value('mentor.photo.src'))} ${F.value('mentor.photo.width')}w" sizes="${sizes}" width="${F.value('mentor.photo.width')}" height="${F.value('mentor.photo.height')}" alt="${F.plain('mentor.name')}"${eager ? '' : ' loading="lazy"'} decoding="async">`;

// How Calendly lets a visitor book all five free sessions: one at a time. The numerals
// come from the stylesheet, so the page's text carries no figure beyond his facts.
export const bookingSteps = ({ F }, { headingLevel = 3 } = {}) => {
  const free = inWords(F.value('offer.freeSessions'));
  const h = `h${headingLevel}`;
  return `
<ol class="steps">
  <li>
    <${h}>Book your first session</${h}>
    <p>Choose a day and time in the booking calendar, then confirm it with your name and email address. Calendly emails you a confirmation.</p>
  </li>
  <li>
    <${h}>Book the next one</${h}>
    <p>Calendly books one session at a time. Once it has confirmed a session, choose “Book another session” under the calendar, or open this page again, and pick your next time.</p>
  </li>
  <li>
    <${h}>Repeat until all ${free} are booked</${h}>
    <p>Each session has its own confirmation email, with links to move or cancel it.</p>
  </li>
</ol>`;
};

// The way to begin: one button and one plain link (by default, to ask a question first).
export const action = (ctx, more = `<a class="more" href="${ctx.href('contact')}">Ask a question first</a>`) =>
  `<p class="action"><a class="btn" href="${ctx.href('book')}">Book a free session</a>${more}</p>`;

// The last row of a page: a plain label, at most one sentence, and the way to begin. With no
// title it is the button and link alone, in the words' column under a hairline.
export const closing = (ctx, { title, text, more } = {}) => {
  const body = `${text ? `<p>${text}</p>\n    ` : ''}${action(ctx, more)}`;
  if (!title) return `\n<div class="row row-end row-bare">\n  <div class="row-body">\n    ${body}\n  </div>\n</div>`;
  return row({ id: 'cta-title', title, className: 'row-end', body });
};
