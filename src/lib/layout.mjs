// The page shell shared by every page: head, header with the booking popup button,
// footer, and the Calendly consent dialog.
import { esc } from './facts.mjs';

export const CONSENT_KEY = 'deeprest-calendly-consent';

// Runs before first paint so the page never shifts when JavaScript starts:
// it swaps the no-js class and notes a remembered choice to load Calendly.
export const HEAD_SCRIPT =
  `(function(d){d.className='js';try{if(localStorage.getItem('${CONSENT_KEY}')==='granted')` +
  `d.classList.add('calendly-consented')}catch(e){}})(document.documentElement)`;

export const NAV = [
  { slug: 'mentoring', label: 'Mentoring' },
  { slug: 'about', label: 'About Nick' },
  { slug: 'faq', label: 'Questions' },
  { slug: 'contact', label: 'Contact' },
];

export const FOOTER_PAGES = [
  { slug: 'mentoring', label: 'Mentoring' },
  { slug: 'about', label: 'About Nick' },
  { slug: 'faq', label: 'Questions' },
  { slug: 'book', label: 'Book a free session' },
  { slug: 'contact', label: 'Contact' },
];

export function renderPage(ctx, page, main) {
  const { F, href, asset, csp, site, year } = ctx;
  const current = (slug) => (slug === page.slug ? ' aria-current="page"' : '');

  F.setContext(page.name, 'Page title and description');
  const title = page.title(ctx);
  const description = page.description(ctx);

  F.setContext(page.name, 'Header');
  F.value('calendly.url'); // the header button opens this link in Calendly's popup
  // The name in type is the mark, as on the four New York sites the design draws on: no logo.
  const header = `
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="container header-bar">
    <a class="brand" href="${href('')}">DeepRest</a>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul class="site-nav-list">
        ${NAV.map((n) => `<li><a href="${href(n.slug)}"${current(n.slug)}>${n.label}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <div class="header-actions">
      <a class="btn btn-book" href="${href('book')}" data-calendly-popup${current('book')}>Book<span class="btn-book-more">&nbsp;a free session</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    </div>
  </div>
</header>`;

  F.setContext(page.name, 'Footer');
  const footer = `
<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-about">
      <p class="footer-brand"><a href="${href('')}">DeepRest</a></p>
      <p class="footer-tagline">Tech-addiction mentoring with <span class="nowrap">${F.text('mentor.name')}</span>.</p>
      <p class="footer-email">${emailLink(F)}</p>
    </div>
    <nav aria-label="Footer">
      <ul class="footer-links">
        ${FOOTER_PAGES.map((n) => `<li><a href="${href(n.slug)}"${current(n.slug)}>${n.label}</a></li>`).join('\n        ')}
      </ul>
    </nav>
  </div>
  <div class="container">
    <div class="footer-base">
      <p>© ${year} DeepRest</p>
      <ul class="footer-legal">
        <li><a href="${href('privacy')}"${current('privacy')}>Privacy</a></li>
        <li><a href="${href('cookies')}"${current('cookies')}>Cookies</a></li>
      </ul>
    </div>
  </div>
</footer>`;

  F.setContext(page.name, 'Booking dialog');
  const dialog = `
<dialog class="consent-dialog" id="calendly-consent" aria-labelledby="calendly-consent-title" aria-describedby="calendly-consent-text">
  <form method="dialog" class="consent-dialog-form">
    <h2 id="calendly-consent-title">Booking opens Calendly</h2>
    <p id="calendly-consent-text">DeepRest’s sessions are booked through Calendly. If you continue, Calendly’s booking calendar opens; it sets cookies on your device and connects to services Calendly uses, such as Google reCAPTCHA and Stripe. <a class="nowrap" href="${href('cookies')}#calendly">See what is loaded</a>.</p>
    <div class="consent-dialog-actions">
      <button class="btn" value="continue" autofocus>Continue to booking</button>
      <button class="btn btn-secondary" value="cancel">Not now</button>
    </div>
  </form>
</dialog>`;

  F.setContext(page.name, 'Main content');
  const body = main(ctx);

  const canonical = site.url + (page.slug ? `${page.slug}/` : '');
  return `<!doctype html>
<html lang="en-GB" class="no-js" data-calendly-url="${esc(ctx.calendlyUrl)}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${esc(csp)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${page.is404 ? `<base href="${esc(site.basePath)}">` : `<link rel="canonical" href="${esc(canonical)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="DeepRest">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${page.is404 ? '' : `<meta property="og:url" content="${esc(canonical)}">\n`}<meta property="og:image" content="${esc(site.url)}assets/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(F.plain('mentor.name'))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#050607">
<link rel="icon" href="${asset('img/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${asset('img/apple-touch-icon.png')}">
<link rel="preload" href="${asset('fonts/source-serif-4-latin-wght.woff2', false)}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/site.css')}">
<script>${HEAD_SCRIPT}</script>
<script src="${asset('js/site.js')}" defer></script>
</head>
<body>
${header}
<main id="main" tabindex="-1">
${body}
</main>
${footer}
${dialog}
</body>
</html>
`;
}

// The practice's email address as a link, with no icon: the words carry it.
export function emailLink(F) {
  if (F.isPlaceholder('practice.email')) return F.text('practice.email');
  const v = F.value('practice.email');
  return `<a href="mailto:${esc(v)}">${esc(v)}</a>`;
}
