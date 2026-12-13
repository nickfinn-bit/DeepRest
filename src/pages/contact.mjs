import { emailLink } from '../lib/layout.mjs';
import { pageHead, row } from '../lib/ui.mjs';

// Plain contact: the address set large under a plain label, the booking page, and a note on
// writing. No form. The words are in site.copy.json (section "contact"); the address is the
// practice's, from site.config.json.
export default {
  slug: 'contact',
  name: 'Contact',
  title: ({ C }) => C.plain('contact.title'),
  description: ({ C }) => C.plain('contact.description'),
  main: (ctx) => {
    const { C, F, href } = ctx;
    return `
${pageHead({
  title: C.text('contact.heading'),
  lead: C('contact.lead'),
})}

<div class="container rows">
${row({
  id: 'email-title',
  title: C.text('contact.s1.title'),
  body: `<p class="address">${emailLink(F)}</p>
    ${C.paras('contact.s1.text')}`,
})}
${row({
  id: 'writing-title',
  title: C.text('contact.s2.title'),
  body: C.paras('contact.s2.text'),
})}
${row({
  id: 'book-title',
  title: C.text('contact.s3.title'),
  body: `${C.paras('contact.s3.text')}
    <p class="more"><a href="${href('book')}">${C.text('contact.s3.link')}</a></p>`,
})}
</div>`;
  },
};
