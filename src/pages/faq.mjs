import { closing, pageHead, row } from '../lib/ui.mjs';

// Each question a plain heading with its answer beside it, all open: no accordion. The words
// are in site.copy.json (section "faq"); the anchors stay here, as other pages link to them.
const item = (id, q, a) => row({ id: `${id}-q`, anchor: id, title: q, className: 'qa', body: a });

export default {
  slug: 'faq',
  name: 'FAQ',
  title: ({ C }) => C.plain('faq.title'),
  description: ({ C }) => C.plain('faq.description'),
  main: (ctx) => {
    const { C, href } = ctx;
    const qa = (id, more = '') =>
      item(id, C.text(`faq.${id}.q`), `\n    ${C.paras(`faq.${id}.a`)}${more ? `\n    ${more}` : ''}`);
    return `
${pageHead({
  title: C.text('faq.heading'),
  lead: C('faq.lead'),
})}

<div class="container rows">
${qa('free')}
${qa('nick', `<p class="more"><a href="${href('about')}">${C.text('faq.nick.link')}</a></p>`)}
${qa('approach')}
${qa('book')}
${qa('cancel')}
${qa('data')}
${closing(ctx)}
</div>`;
  },
};
