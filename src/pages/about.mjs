import { closing, portrait } from '../lib/ui.mjs';

// One portrait beside his name and his bio, as Epstein's About is set, then the way to begin.
// The words are in site.copy.json (section "about"); the bio carries all eight of his facts in
// his words (npm run verify:facts checks it).
export default {
  slug: 'about',
  name: 'About Nick',
  title: ({ C }) => C.plain('about.title'),
  description: ({ C }) => C.plain('about.description'),
  main: (ctx) => {
    const { C } = ctx;
    return `
<div class="container about-grid">
  ${portrait(ctx, { className: 'profile-photo', sizes: '(min-width: 60rem) 25rem, (min-width: 48rem) 20rem, min(100vw, 25rem)', eager: true })}
  <div class="about-intro">
    <h1>${C.text('about.name')}</h1>
    <p class="lead">${C('about.lead')}</p>
    ${C.paras('about.bio')}
  </div>
</div>

<div class="container rows about-rows">
${closing(ctx, {
  title: C.text('about.s1.title'),
  text: C('about.s1.text'),
})}
</div>`;
  },
};
