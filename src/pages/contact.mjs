import { emailLink } from '../lib/layout.mjs';
import { inWords, pageHead, row } from '../lib/ui.mjs';

// Plain contact: the address set large under a plain label, the booking page, and a note on
// writing. No form.
export default {
  slug: 'contact',
  name: 'Contact',
  title: () => 'Contact | DeepRest',
  description: ({ F }) => `How to contact DeepRest and ${F.plain('mentor.name')} by email, or book a free session online.`,
  main: (ctx) => {
    const { F, href } = ctx;
    const nick = F.text('mentor.firstName');
    return `
${pageHead({
  title: 'Get in touch',
  lead: `Questions before you book? You’re welcome to email ${nick}.`,
})}

<div class="container rows">
${row({
  id: 'email-title',
  title: 'Email',
  body: `<p class="address">${emailLink(F)}</p>
    <p>Emails to this address go to ${nick}.</p>`,
})}
${row({
  id: 'writing-title',
  title: 'When you write',
  body: `<p>Ordinary email is not encrypted from end to end, so please keep your first message short and leave out detailed personal or health information.</p>
    <p>The <a href="${href('privacy')}">privacy policy</a> explains how your messages are handled.</p>`,
})}
${row({
  id: 'book-title',
  title: 'Free sessions',
  body: `<p>Your first ${inWords(F.value('offer.freeSessions'))} sessions are free, as&nbsp;a diagnostic.</p>
    <p class="more"><a href="${href('book')}">Booking calendar</a></p>`,
})}
</div>`;
  },
};
