import { emailLink } from '../lib/layout.mjs';
import { action, approach, capitalise, inWords, pageHead, row } from '../lib/ui.mjs';

export default {
  slug: 'mentoring',
  name: 'Mentoring',
  title: () => 'Mentoring | DeepRest',
  description: ({ F }) =>
    `Tech-addiction mentoring with ${F.plain('mentor.name')}. He has mentored ${F.plain('mentor.clientGroups')} for ${inWords(F.value('mentor.years'))} years, and your first ${inWords(F.value('offer.freeSessions'))} sessions are free, as a diagnostic.`,
  main: (ctx) => {
    const { F, href } = ctx;
    const nick = F.text('mentor.firstName');
    const free = inWords(F.value('offer.freeSessions'));
    return `
${pageHead({
  title: 'Mentoring at DeepRest',
  lead: `Tech-addiction mentoring with ${F.text('mentor.name')}. Your first ${free} sessions are free, as&nbsp;a diagnostic.`,
})}

<div class="container rows">
${row({
  id: 'approach-title',
  title: 'How he works',
  body: `<p class="statement">${approach(ctx)}</p>
    <p class="more"><a href="${href('about')}">About ${nick}</a></p>`,
})}
${row({
  id: 'free-title',
  title: `${capitalise(free)} free sessions to start`,
  body: `<p>Each session is booked separately in the <a href="${href('book')}">booking calendar</a>, which shows how long it lasts and how you will meet. Your confirmation email has the details, and links to move or cancel the session.</p>
    <p>If you have a question before you book, email ${emailLink(F)}.</p>
    ${action(ctx, `<a class="more" href="${href('book')}#all-five">How to book all ${free}</a>`)}`,
})}
</div>`;
  },
};
