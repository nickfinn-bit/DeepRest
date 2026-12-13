import { action, pageHead, row } from '../lib/ui.mjs';

// The words are in site.copy.json (section "mentoring").
export default {
  slug: 'mentoring',
  name: 'Mentoring',
  title: ({ C }) => C.plain('mentoring.title'),
  description: ({ C }) => C.plain('mentoring.description'),
  main: (ctx) => {
    const { C, href } = ctx;
    return `
${pageHead({
  title: C.text('mentoring.heading'),
  lead: C('mentoring.lead'),
})}

<div class="container rows">
${row({
  id: 'approach-title',
  title: C.text('mentoring.s1.title'),
  body: `<p class="statement">${C('mentoring.s1.text')}</p>
    <p class="more"><a href="${href('about')}">${C.text('mentoring.s1.link')}</a></p>`,
})}
${row({
  id: 'free-title',
  title: C.text('mentoring.s2.title'),
  body: `${C.paras('mentoring.s2.text')}
    ${action(ctx, `<a class="more" href="${href('book')}#all-five">${C.text('mentoring.s2.link')}</a>`)}`,
})}
</div>`;
  },
};
