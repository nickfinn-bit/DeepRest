import { approach, background, closing, inWords, pageHead, row } from '../lib/ui.mjs';
import { emailLink } from '../lib/layout.mjs';

// Each question a plain heading with its answer beside it, all open: no accordion.
const item = (id, q, a) => row({ id: `${id}-q`, anchor: id, title: q, className: 'qa', body: a });

export default {
  slug: 'faq',
  name: 'FAQ',
  title: () => 'Questions and answers | DeepRest',
  description: ({ F }) =>
    `Answers to questions about mentoring at DeepRest: the ${inWords(F.value('offer.freeSessions'))} free sessions, ${F.plain('mentor.firstName')}’s approach, booking all ${inWords(F.value('offer.freeSessions'))} and cancelling.`,
  main: (ctx) => {
    const { F, href } = ctx;
    const nick = F.text('mentor.firstName');
    const free = inWords(F.value('offer.freeSessions'));
    return `
${pageHead({
  title: 'Questions and answers',
  lead: 'If your question isn’t answered here, you’re welcome to <a href="' + href('contact') + '">get in touch</a>.',
})}

<div class="container rows">
${item('free', `Are the first ${free} sessions really free?`, `
    <p>Yes. Your first ${free} sessions are free, as&nbsp;a diagnostic. There is nothing to pay for them.</p>`)}
${item('nick', `Who is ${nick}?`, `
    <p>${F.text('mentor.name')} is the mentor behind DeepRest. He has mentored ${F.text('mentor.clientGroups')} for ${inWords(F.value('mentor.years'))} years, with a ${F.text('mentor.satisfaction')} satisfaction rate across ${F.text('mentor.clients')} clients.</p>
    <p>${background(ctx)}</p>
    <p class="more"><a href="${href('about')}">More about ${nick}</a></p>`)}
${item('approach', `What is ${nick}’s approach?`, `
    <p>${approach(ctx)}</p>`)}
${item('book', 'How do I book?', `
    <p>Choose a day and time in the <a href="${href('book')}">booking calendar</a>, and confirm it with your name and email address. Calendly books one session at a time, so you book each of your ${free} free sessions separately: the booking page explains <a href="${href('book')}#all-five">how to book all ${free}</a>. The calendar shows how long a session lasts and how you will meet, and your confirmation email has the details.</p>
    <p>The calendar is provided by Calendly and loads only once you agree to it. Calendly then sets cookies on your device and connects to services it uses, such as Google reCAPTCHA and Stripe. The <a href="${href('cookies')}#calendly">cookie notice</a> lists what is loaded.</p>`)}
${item('cancel', 'Can I cancel or move a session?', `
    <p>Yes. Your confirmation email from Calendly has links to cancel the session or move it to another time.</p>`)}
${item('data', 'What happens to the details I give?', `
    <p>Bookings are made through Calendly, which holds your booking details for DeepRest. The <a href="${href('privacy')}">privacy policy</a> explains what is collected and why, and how to ask about it: write to ${emailLink(F)}.</p>`)}
${closing(ctx)}
</div>`;
  },
};
