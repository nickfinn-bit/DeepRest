import { approach, background, closing, inWords, portrait } from '../lib/ui.mjs';

// One portrait beside his name and one paragraph, as Epstein's About is set, then the way to
// begin. The paragraph carries all eight of his facts in his words.
export default {
  slug: 'about',
  name: 'About Nick',
  title: ({ F }) => `About ${F.plain('mentor.name')} | DeepRest`,
  description: ({ F }) =>
    `${F.plain('mentor.name')} grew up in ${F.plain('mentor.background.grewUp')} and studied ${F.plain('mentor.background.subject')}. He has mentored ${F.plain('mentor.clientGroups')} for ${inWords(F.value('mentor.years'))} years, with a ${F.plain('mentor.satisfaction')} satisfaction rate across ${F.plain('mentor.clients')} clients.`,
  main: (ctx) => {
    const { F } = ctx;
    const nick = F.text('mentor.firstName');
    return `
<div class="container about-grid">
  ${portrait(ctx, { className: 'profile-photo', sizes: '(min-width: 60rem) 25rem, (min-width: 48rem) 20rem, min(100vw, 25rem)', eager: true })}
  <div class="about-intro">
    <h1>${F.text('mentor.name')}</h1>
    <p class="lead">The mentor behind DeepRest.</p>
    <p>${background(ctx)} ${nick} has mentored ${F.text('mentor.clientGroups')} for ${inWords(F.value('mentor.years'))} years, with a ${F.text('mentor.satisfaction')} satisfaction rate across ${F.text('mentor.clients')} clients. DeepRest is his own <span class="nowrap">tech-addiction</span> mentoring practice. ${approach(ctx)}</p>
  </div>
</div>

<div class="container rows about-rows">
${closing(ctx, {
  title: 'Free sessions',
  text: `Your first ${inWords(F.value('offer.freeSessions'))} sessions are free, as&nbsp;a diagnostic.`,
})}
</div>`;
  },
};
