import { closing, portrait, row } from '../lib/ui.mjs';

// The person first: his name over his portrait, then his record in one sentence, with the way
// to more about him, and the free sessions with the way to begin. How he works is Mentoring's
// to say, not repeated here. The header's button is the only booking button on the first
// screen. The words are in site.copy.json (section "home").
export default {
  slug: '',
  name: 'Home',
  title: ({ C }) => C.plain('home.title'),
  description: ({ C }) => C.plain('home.description'),
  main: (ctx) => {
    const { C, href } = ctx;
    return `
<section class="portrait-band" aria-labelledby="hero-title">
  <div class="container portrait-band-grid">
    <div class="portrait-band-copy">
      <h1 id="hero-title">${C.text('home.name')}</h1>
      <p class="portrait-band-lead">${C('home.lead')}</p>
    </div>
    <div class="portrait-band-photo">
      ${portrait(ctx, { className: 'portrait', sizes: '(min-width: 25rem) 25rem, 100vw', eager: true })}
    </div>
  </div>
</section>

<div class="container rows">
${row({
  id: 'record-title',
  title: C.text('home.s1.title'),
  body: `<p class="statement">${C('home.s1.text')}</p>
    <p class="more"><a href="${href('about')}">${C.text('home.s1.link')}</a></p>`,
})}
${closing(ctx, {
  title: C.text('home.s2.title'),
  text: C('home.s2.text'),
  more: `<a class="more" href="${href('book')}#all-five">${C.text('home.s2.link')}</a>`,
})}
</div>`;
  },
};
