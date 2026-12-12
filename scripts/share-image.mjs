// Makes the picture link previews show (og:image): 1200 x 630, his name in the site's serif on
// the home band's black, with his portrait on the right, faded into the black as on the home
// page. Built from the site's own font and photograph, so it carries nothing the site does not.
// Run it again after the photograph or the name changes; the build copies the result.
//   node scripts/share-image.mjs     writes src/assets/img/share.jpg
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';
import { ROOT } from './verify/common.mjs';

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const pick = (obj, dotted) => dotted.split('.').reduce((o, k) => o?.[k], obj);
const value = (key) => {
  const v = pick(config, key);
  return v && typeof v === 'object' && 'value' in v ? v.value : v;
};
const name = value('mentor.name');
const photo = value('mentor.photo.src');
if (typeof name !== 'string' || typeof photo !== 'string') throw new Error('site.config.json needs mentor.name and mentor.photo.src');

const ASSETS = path.join(ROOT, 'src', 'assets');
const dataUrl = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ASSETS, file)).toString('base64')}`;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const html = `<!doctype html><html><head><style>
@font-face { font-family: "Source Serif 4"; src: url(${dataUrl('fonts/source-serif-4-latin-wght.woff2', 'font/woff2')}) format("woff2"); font-weight: 200 900; }
html, body { margin: 0; width: 1200px; height: 630px; background: #050607; overflow: hidden; }
img { position: absolute; top: 0; right: 0; width: 630px; height: 630px;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 180px), linear-gradient(to bottom, #000 72%, transparent);
  -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, transparent, #000 180px), linear-gradient(to bottom, #000 72%, transparent);
  mask-composite: intersect; }
h1 { position: absolute; left: 80px; top: 50%; transform: translateY(-50%); width: 620px; margin: 0;
  font: 300 96px/1.05 "Source Serif 4", Georgia, serif; color: #efe9df; letter-spacing: -0.01em; }
</style></head><body><img src="${dataUrl(photo, 'image/jpeg')}" alt=""><h1>${esc(name)}</h1></body></html>`;

const browser = await puppeteer.launch();
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const serif = await page.evaluate(() => document.fonts.check('300 96px "Source Serif 4"'));
  if (!serif) throw new Error('the serif did not load');
  const out = path.join(ASSETS, 'img', 'share.jpg');
  await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
  console.log(`Wrote ${path.relative(ROOT, out)} (1200 x 630, ${Math.round(fs.statSync(out).size / 1024)} KB)`);
} finally {
  await browser.close();
}
