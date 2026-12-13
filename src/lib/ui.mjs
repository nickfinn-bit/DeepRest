// Small building blocks shared by the pages.
import { icons } from './icons.mjs';

// Small whole numbers as words, for running text: 5 -> "five".
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const inWords = (n) => WORDS[n] ?? String(n);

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

// His LinkedIn profile picture, at LinkedIn's 400 and 800 pixel sizes.
export const portrait = ({ F, asset }, { className = 'portrait', sizes = '(min-width: 48rem) 25rem, 100vw', eager = false } = {}) =>
  `<img class="${className}" src="${asset(F.value('mentor.photo.src'))}" srcset="${asset(F.value('mentor.photo.srcSmall'))} ${F.value('mentor.photo.smallWidth')}w, ${asset(F.value('mentor.photo.src'))} ${F.value('mentor.photo.width')}w" sizes="${sizes}" width="${F.value('mentor.photo.width')}" height="${F.value('mentor.photo.height')}" alt="${F.plain('mentor.name')}"${eager ? '' : ' loading="lazy"'} decoding="async">`;

// How Calendly lets a visitor book all five free sessions: one at a time. The numerals
// come from the stylesheet, so the page's text carries no figure beyond his facts. The words
// are in site.copy.json (section "book", step1 to step3).
export const bookingSteps = ({ C }, { headingLevel = 3 } = {}) => {
  const h = `h${headingLevel}`;
  const step = (n) => `
  <li>
    <${h}>${C.text(`book.step${n}.title`)}</${h}>
    <p>${C(`book.step${n}.text`)}</p>
  </li>`;
  return `
<ol class="steps">${step(1)}${step(2)}${step(3)}
</ol>`;
};

// The way to begin: one button and one plain link (by default, to ask a question first).
export const action = (ctx, more = `<a class="more" href="${ctx.href('contact')}">${ctx.C.text('site.askFirst')}</a>`) =>
  `<p class="action"><a class="btn" href="${ctx.href('book')}">${ctx.C.text('site.book')}</a>${more}</p>`;

// The last row of a page: a plain label, at most one sentence, and the way to begin. With no
// title it is the button and link alone, in the words' column under a hairline.
export const closing = (ctx, { title, text, more } = {}) => {
  const body = `${text ? `<p>${text}</p>\n    ` : ''}${action(ctx, more)}`;
  if (!title) return `\n<div class="row row-end row-bare">\n  <div class="row-body">\n    ${body}\n  </div>\n</div>`;
  return row({ id: 'cta-title', title, className: 'row-end', body });
};
