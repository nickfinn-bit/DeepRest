import { closing, inWords, portrait, row } from '../lib/ui.mjs';

// The person first: his name over his portrait on its own black, as Winch and Epstein set
// theirs; then his record in one sentence, with the way to more about him, and the free
// sessions with the way to begin. How he works is Mentoring's to say, not repeated here.
// The header's button is the only booking button on the first screen.
export default {
  slug: '',
  name: 'Home',
  title: ({ F }) => `DeepRest: tech-addiction mentoring with ${F.plain('mentor.name')}`,
  description: ({ F }) =>
    `DeepRest is ${F.plain('mentor.name')}’s tech-addiction mentoring practice. He has mentored ${F.plain('mentor.clientGroups')} for ${inWords(F.value('mentor.years'))} years, ` +
    `with a ${F.plain('mentor.satisfaction')} satisfaction rate across ${F.plain('mentor.clients')} clients. Your first ${inWords(F.value('offer.freeSessions'))} sessions are free.`,
  main: (ctx) => {
    const { F, href } = ctx;
    const free = inWords(F.value('offer.freeSessions'));
    const nick = F.text('mentor.firstName');
    return `
<section class="portrait-band" aria-labelledby="hero-title">
  <div class="container portrait-band-grid">
    <div class="portrait-band-copy">
      <h1 id="hero-title">${F.text('mentor.name')}</h1>
      <p class="portrait-band-lead"><span class="lead-line"><span class="nowrap">Tech-addiction</span> mentoring at DeepRest.</span> <span class="lead-line">Take back your time from tech.</span></p>
    </div>
    <div class="portrait-band-photo">
      ${portrait(ctx, { className: 'portrait', sizes: '(min-width: 25rem) 25rem, 100vw', eager: true })}
    </div>
  </div>
</section>

<div class="container rows">
${row({
  id: 'record-title',
  title: 'His record',
  body: `<p class="statement">${nick} has mentored ${F.text('mentor.clientGroups')} for ${inWords(F.value('mentor.years'))} years, with a ${F.text('mentor.satisfaction')} satisfaction rate across ${F.text('mentor.clients')} clients.</p>
    <p class="more"><a href="${href('about')}">About ${nick}</a></p>`,
})}
${closing(ctx, {
  title: 'Free sessions',
  text: `Your first ${free} sessions are free, as&nbsp;a diagnostic.`,
  more: `<a class="more" href="${href('book')}#all-five">How to book all ${free}</a>`,
})}
</div>`;
  },
};
