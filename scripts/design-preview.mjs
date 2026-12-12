// Builds /designs/: every page again, with the four design studies in src/preview/ (after the
// sites of Esther Perel, Orna Guralnik, Guy Winch and Mark Epstein) and a bar to switch between
// them and the current design, so Nick can choose one on his phone. Nothing on the site links
// to it, and its pages ask search engines not to index them. Delete src/preview/ to drop it.
import fs from 'node:fs';
import path from 'node:path';

export function buildDesignPreview(root, dist) {
  const src = path.join(root, 'src', 'preview');
  if (!fs.existsSync(src)) return 0;
  const out = path.join(dist, 'designs');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const entry of fs.readdirSync(dist)) {
    if (['designs', 'CNAME', '.nojekyll', 'sitemap.xml', 'robots.txt'].includes(entry)) continue;
    fs.cpSync(path.join(dist, entry), path.join(out, entry), { recursive: true });
  }
  fs.cpSync(path.join(src, 'fonts'), path.join(out, 'assets', 'fonts'), { recursive: true });
  fs.copyFileSync(path.join(src, 'designs.css'), path.join(out, 'assets', 'css', 'designs.css'));
  fs.copyFileSync(path.join(src, 'designs.js'), path.join(out, 'assets', 'js', 'designs.js'));

  let pages = 0;
  const visit = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) visit(p);
      else if (e.name.endsWith('.html')) {
        const html = fs.readFileSync(p, 'utf8');
        const m = html.match(/href="([^"]*)assets\/css\/site\.css[?"]/);
        if (!m) continue;
        const tags =
          '<meta name="robots" content="noindex, nofollow">\n' +
          `<link rel="stylesheet" href="${m[1]}assets/css/designs.css">\n` +
          `<script src="${m[1]}assets/js/designs.js"></script>\n`;
        fs.writeFileSync(p, html.replace('</head>', `${tags}</head>`));
        pages += 1;
      }
    }
  };
  visit(out);
  return pages;
}
