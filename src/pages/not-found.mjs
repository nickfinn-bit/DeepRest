import { NAV } from '../lib/layout.mjs';
import { pageHead } from '../lib/ui.mjs';

// GitHub Pages serves 404.html for any missing address, at any depth, so this
// page links from the site root through a <base> element instead of relative paths.
// The words are in site.copy.json (section "notfound"; the links use the menu's words).
export default {
  slug: '404',
  name: 'Page not found',
  is404: true,
  title: ({ C }) => C.plain('notfound.title'),
  description: ({ C }) => C.plain('notfound.description'),
  main: ({ C, href }) => `
${pageHead({
  title: C.text('notfound.heading'),
  lead: C('notfound.lead'),
})}

<section class="section-tight" aria-labelledby="next-title">
  <div class="container narrow">
    <h2 id="next-title" class="visually-hidden">Where to next</h2>
    <ul class="link-list">
      <li><a href="${href('')}">${C.text('notfound.home')}</a></li>
      ${[...NAV, { slug: 'book', key: 'site.book' }].map((n) => `<li><a href="${href(n.slug)}">${C.text(n.key)}</a></li>`).join('\n      ')}
    </ul>
  </div>
</section>`,
};
