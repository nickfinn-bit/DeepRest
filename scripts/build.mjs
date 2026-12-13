// Builds the static site into dist/ from site.config.json and src/.
//   node scripts/build.mjs           build, marking placeholders, and regenerate PLACEHOLDERS.md
//   node scripts/build.mjs --strict  refuse to build while any placeholder remains (used to publish)
// --config=<file> and --out=<dir> build from another config into another folder (used by tests);
// --copy=<file> takes the pages' words from another file than site.copy.json.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadCopy } from '../src/lib/copy.mjs';
import { createFacts, listPlaceholders } from '../src/lib/facts.mjs';
import { HEAD_SCRIPT, renderPage } from '../src/lib/layout.mjs';
import { REVIEW_NOTES } from '../src/lib/review-notes.mjs';
import { PAGES } from '../src/pages/index.mjs';
import { buildDesignPreview } from './design-preview.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const option = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const DIST = path.resolve(option('out') || path.join(ROOT, 'dist'));
const CONFIG = path.resolve(option('config') || path.join(ROOT, 'site.config.json'));
const strict = process.argv.includes('--strict');

const config = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
const placeholders = listPlaceholders(config);
// Every word the pages show, as edited in Nick's Google Doc (README.md, Website text).
const copy = loadCopy(JSON.parse(fs.readFileSync(path.resolve(option('copy') || path.join(ROOT, 'site.copy.json')), 'utf8')));

if (strict && placeholders.length) {
  console.error(`Refusing to build for publishing: ${placeholders.length} placeholders remain in site.config.json:`);
  for (const p of placeholders) console.error(`  - ${p.key}: ${p.placeholder}`);
  process.exit(1);
}

const F = createFacts(config);
F.setContext('*', 'Canonical and sharing address, sitemap.xml and robots.txt');
const siteUrl = F.value('site.url');
if (!/^https:\/\/[^/]+\/(.*\/)?$/.test(siteUrl)) throw new Error(`site.url must be https and end with "/": ${siteUrl}`);
const site = { url: siteUrl, basePath: new URL(siteUrl).pathname };

// Fresh output folder, with the static assets copied in.
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'src', 'assets'), path.join(DIST, 'assets'), { recursive: true });
// Text assets with LF line endings, whatever the checkout uses, so a build on Windows and
// the publishing workflow's build on Linux are byte-for-byte the same (and so are the
// cache-busting hashes below).
for (const f of fs.readdirSync(path.join(DIST, 'assets'), { recursive: true })) {
  const file = path.join(DIST, 'assets', f);
  if (/\.(css|js|svg|txt)$/.test(f)) fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
}

const hashOf = (data) => crypto.createHash('sha256').update(data).digest();
const versions = Object.fromEntries(
  ['css/site.css', 'js/site.js'].map((p) => [p, hashOf(fs.readFileSync(path.join(DIST, 'assets', p))).toString('hex').slice(0, 10)]),
);

const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${hashOf(HEAD_SCRIPT).toString('base64')}' https://assets.calendly.com`,
  "style-src 'self' https://assets.calendly.com",
  "img-src 'self' data: https://assets.calendly.com",
  "font-src 'self'",
  "connect-src 'self'",
  'frame-src https://calendly.com',
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const year = new Date().getFullYear();
const calendlyUrl = F.isPlaceholder('calendly.url') ? config.calendly.url.interim : config.calendly.url;
if (!/^https:\/\/calendly\.com\/[\w-]+\/[\w-]+$/.test(calendlyUrl)) throw new Error(`calendly.url is not a Calendly event link: ${calendlyUrl}`);

for (const page of PAGES) {
  // Pages live at <slug>/index.html; links are relative so the site works under any base path.
  const prefix = page.slug && !page.is404 ? '../' : '';
  const href = (slug) => (slug ? `${prefix}${slug}/` : prefix || './');
  const ctx = {
    C: copy.forPage(href),
    F,
    site,
    csp,
    year,
    calendlyUrl,
    href,
    asset: (p, bust = true) => `${prefix}assets/${p}${bust && versions[p] ? `?v=${versions[p]}` : ''}`,
  };
  const html = renderPage(ctx, page, page.main);
  if (strict && /data-ph=|class="ph/.test(html)) throw new Error(`${page.name} still renders a placeholder`);
  const file = page.is404 ? path.join(DIST, '404.html') : path.join(DIST, page.slug, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
const unshown = copy.unused();
if (unshown.length) throw new Error(`site.copy.json holds words no page shows: ${unshown.join(', ')}`);

// GitHub Pages: serve files as they are, without Jekyll.
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
const indexable = PAGES.filter((p) => !p.is404);
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    indexable.map((p) => `  <url><loc>${site.url}${p.slug ? `${p.slug}/` : ''}</loc></url>`).join('\n') +
    '\n</urlset>\n',
);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);

// The design studies for Nick to choose from, at /designs/, while src/preview/ exists.
const previewPages = buildDesignPreview(ROOT, DIST);
if (previewPages) console.log(`Design preview: ${previewPages} pages in ${path.relative(ROOT, path.join(DIST, 'designs'))}/`);

if (!strict && !option('config')) writePlaceholdersReport();
console.log(
  `Built ${PAGES.length} pages into ${path.relative(ROOT, DIST) || '.'}/ for ${site.url}` +
    (placeholders.length ? ` with ${placeholders.length} placeholders (not publishable).` : ' with no placeholders.'),
);

function writePlaceholdersReport() {
  const pageNames = PAGES.map((p) => p.name);
  const where = (key) => {
    const byRegion = new Map();
    for (const u of F.usage.filter((u) => u.key === key)) {
      if (!byRegion.has(u.region)) byRegion.set(u.region, new Set());
      byRegion.get(u.region).add(u.page);
    }
    if (!byRegion.size) return 'Not shown on any page';
    return [...byRegion]
      .map(([region, pages]) => {
        const every = pages.has('*') || pages.size === pageNames.length;
        const list = every ? 'every page' : pageNames.filter((n) => pages.has(n)).join(', ');
        return `${region}: ${list}`;
      })
      .join('<br>');
  };
  const cell = (s) => String(s).replace(/\|/g, '\\|');
  const rows = placeholders.map(
    (p, i) => `| ${i + 1} | \`${p.key}\` | ${cell(p.needs)} | ${where(p.key)} |`,
  );
  const interim = placeholders.filter((p) => p.interim);
  const dropped = config._dropped || [];
  const status = placeholders.length
    ? `**${placeholders.length} placeholders remain.** Every fact below is unknown until it is supplied, so the site shows each one as a marked placeholder. Do not publish while any remain: \`npm run build:strict\`, which the publishing workflow runs, refuses to build until there are none.

To fill one in, replace its \`{ "placeholder": ... }\` object in \`site.config.json\` with the real value, then run \`npm run build\`.

| # | Config key | What is needed | Where it appears |
|---|---|---|---|
${rows.join('\n')}
${interim.length ? `
## Interim values in use

Until they are confirmed, these placeholders use a working interim value so the site can be built and tested:

${interim.map((p) => `- \`${p.key}\`: ${p.interim}`).join('\n')}
` : ''}`
    : '**0 placeholders remain.** Every fact the site states is in `site.config.json` with its source, so `npm run build:strict`, which the publishing workflow runs, builds the site.';
  // The card every Markdown file in the repository carries (the list of file kinds' rule).
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const md = `# Placeholders

Generated by \`npm run build\` from \`site.config.json\`; do not edit by hand.

## About

description: The placeholders still in \`site.config.json\`, the facts left off the DeepRest site for want of a source, and the wording beyond Nick's own words that he should check, written by \`npm run build\` from \`site.config.json\` and \`src/lib/review-notes.mjs\`.
aim: To show what Nick still needs to supply or confirm, and to list what \`npm run build:strict\` refuses to publish while it remains.
numerical_result_summary: ${count(placeholders.length, 'placeholder remains', 'placeholders remain')}; ${count(dropped.length, 'fact', 'facts')} left out for want of a source; ${count(REVIEW_NOTES.length, 'passage', 'passages')} of wording for Nick to check.

## Placeholders remaining

${status}

## Left out for want of a fact

These are not on the site because the fact is not known. Each can be added to \`site.config.json\` once Nick supplies it:

${dropped.map((d) => `- **${d.fact}**: would go in ${d.use}.`).join('\n')}

## Wording for Nick to check

These passages contain no unknown facts, but they describe how DeepRest works in general terms, beyond Nick's own words. He should confirm that each matches his practice:

${REVIEW_NOTES.map((n) => `- **${n.where}:** ${n.what}`).join('\n')}
`;
  fs.writeFileSync(path.join(ROOT, 'PLACEHOLDERS.md'), md);
}
