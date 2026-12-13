// The Google Doc "DeepRest website text": every word of site.copy.json, page by page, in a
// two-column table per page (where on the page | the words), which Nick edits in Google Docs.
//   node scripts/copy-doc.mjs status   what differs between the Doc and site.copy.json (changes nothing)
//   node scripts/copy-doc.mjs pull     write Nick's edits in the Doc into site.copy.json
//   node scripts/copy-doc.mjs write    rewrite the Doc from site.copy.json; refuses while the Doc
//                                      holds edits not yet pulled (--force overrides)
//   node scripts/copy-doc.mjs create   make the Doc in the Drive folder (once)
// The Doc's id, its folder, the path of the Google token (his own account, with the Drive and
// Docs scopes) and the words as last synced are kept in .private/copy-doc.json, which is not
// published. Each block is compared three ways: the Doc, site.copy.json, and the words as
// last synced. A block he changed in the Doc is pulled; a block changed in site.copy.json since
// is kept, and `write` brings the Doc up to date; a block changed on both sides is a conflict,
// reported and left alone. A block he did not change keeps its markup exactly; a changed one
// is rebuilt from the Doc, keeping the old block's non-breaking spaces, no-wrap spans and link
// classes where their words survive, with straight quotes made curly.
import fs from 'node:fs';
import path from 'node:path';
import { copyBlocks } from '../src/lib/copy.mjs';
import { PAGES } from '../src/pages/index.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const COPY_FILE = path.join(ROOT, 'site.copy.json');
const STATE_FILE = path.join(ROOT, '.private', 'copy-doc.json');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8')).site.url;
const SLUGS = new Set(PAGES.filter((p) => !p.is404).map((p) => p.slug));
const DOC_NAME = 'DeepRest website text';
const HEAD = ['Where on the page', 'Text'];

// ---------- Words as runs: { text, link, bold, italic } ----------

const ENTITY = { nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—' };
const decode = (e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITY[e] ?? `&${e};`;

// A site link as written in site.copy.json ("@book#all-five") as the full address, and back.
const absolute = (href) => {
  const m = /^@([\w-]*)(#[\w-]+)?$/.exec(href ?? '');
  return m ? `${SITE}${m[1] ? `${m[1]}/` : ''}${m[2] ?? ''}` : href;
};
// Any address of the site's own pages, with or without "www.", "https", a final "/" or a path.
const HOST = new URL(SITE).hostname.replace(/^www\./, '').replace(/\./g, '\\.');
const OWN = new RegExp(`^https?://(?:www\\.)?${HOST}(?:/([\\w-]*))?/?(#[\\w-]+)?$`, 'i');
const siteHref = (url) => {
  const m = OWN.exec(url ?? '');
  const slug = (m?.[1] ?? '').toLowerCase();
  return m && (slug === '' || SLUGS.has(slug)) ? `@${slug}${m[2] ?? ''}` : url;
};
// One form for any link, so the Doc's and the file's links compare alike.
const sameLink = (url) => (url ? absolute(siteHref(url)) : null);

function runBuilder() {
  const runs = [];
  return {
    runs,
    push(text, style) {
      if (!text) return;
      const last = runs.at(-1);
      if (last && last.link === style.link && last.bold === style.bold && last.italic === style.italic) last.text += text;
      else runs.push({ text, link: style.link ?? null, bold: !!style.bold, italic: !!style.italic });
    },
  };
}

// Inline HTML from site.copy.json as runs. Spans (no-wrap, lead lines) carry no style.
export function htmlToRuns(html) {
  const b = runBuilder();
  const stack = [];
  const style = () => ({ link: stack.findLast((s) => s.link)?.link, bold: stack.some((s) => s.bold), italic: stack.some((s) => s.italic) });
  for (const m of html.matchAll(/<(\/?)([a-z]+)\b([^>]*)>|&(#?\w+);|([^<&]+)|(&)/gi)) {
    if (m[2]) {
      const tag = m[2].toLowerCase();
      if (tag === 'br') b.push('\n', style());
      else if (m[1]) {
        const i = stack.findLastIndex((s) => s.tag === tag);
        if (i >= 0) stack.splice(i, 1);
      } else stack.push({ tag, link: tag === 'a' ? absolute(/href="([^"]*)"/.exec(m[3])?.[1]) : undefined, bold: /^(b|strong)$/.test(tag), italic: /^(i|em)$/.test(tag) });
    } else b.push(m[4] ? decode(m[4]) : m[5] ?? m[6], style());
  }
  return b.runs;
}

// A block of site.copy.json as paragraphs of runs.
const blockParas = (block) =>
  'text' in block ? [[{ text: block.text, link: null, bold: false, italic: false }]] : 'html' in block ? [htmlToRuns(block.html)] : block.paras.map(htmlToRuns);

// Straight quotes made curly, over a whole paragraph's runs at once, so a quote next to a link
// or italics turns the right way. Each replacement keeps the length, so the runs cut back exactly.
const smartQuotes = (t) =>
  t
    .replace(/(^|[\s(\[“‘—–-])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[“—–-])'/g, '$1‘')
    .replace(/'/g, '’');
const smartRuns = (runs) => {
  const all = smartQuotes(runs.map((r) => r.text).join(''));
  let at = 0;
  return runs.map((r) => ({ ...r, text: all.slice(at, (at += r.text.length)) }));
};

// One form for comparing both sides: spaces of any kind as one space, quotes curly, each link in
// one form, and links, bold and italics marked.
const norm = (s) => s.replace(/[\u00a0\u000b\u2028\n\t ]+/g, ' ').replace(/\u2011/g, '-');
export const canon = (paras) =>
  paras
    .map((runs) => {
      const b = runBuilder();
      for (const r of smartRuns(runs)) b.push(norm(r.text), { ...r, link: sameLink(r.link) });
      return b.runs.map((r) => {
        let t = r.text;
        if (r.bold) t = `**${t}**`;
        if (r.italic) t = `_${t}_`;
        return r.link ? `[${t}](${r.link})` : t;
      }).join('').trim();
    })
    .filter(Boolean)
    .join('\n\n');

// ---------- Doc words back to site.copy.json ----------

const escText = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\u00a0/g, '&nbsp;').replace(/[\u000b\u2028\n]/g, ' ');

// Applies fn to the text between tags only.
const inText = (html, fn) => html.split(/(<[^>]+>)/).map((part, i) => (i % 2 ? part : fn(part))).join('');

export function runsToHtml(runs, old = '') {
  let html = smartRuns(runs)
    .map((r) => {
      let t = escText(r.text);
      if (r.bold) t = `<strong>${t}</strong>`;
      if (r.italic) t = `<em>${t}</em>`;
      return r.link ? `<a href="${siteHref(r.link).replace(/"/g, '%22')}">${t}</a>` : t;
    })
    .join('')
    .trim();
  // Keep the old words' typography where they survive: link classes, no-wrap spans, non-breaking spaces.
  for (const m of old.matchAll(/<a ([^>]*)>/g)) {
    const href = /href="([^"]*)"/.exec(m[1])?.[1];
    if (href && m[1] !== `href="${href}"`) html = html.split(`<a href="${href}">`).join(`<a ${m[1]}>`);
  }
  for (const m of old.matchAll(/<span class="nowrap">([^<]+)<\/span>/g)) {
    const words = m[1];
    html = inText(html, (t) => t.split(words).join(`\u0000${words}\u0001`));
  }
  html = html.replace(/\u0000/g, '<span class="nowrap">').replace(/\u0001/g, '</span>').replace(/<span class="nowrap"><span class="nowrap">([^<]*)<\/span><\/span>/g, '<span class="nowrap">$1</span>');
  for (const m of old.matchAll(/([\p{L}\p{N}’]+)&nbsp;([\p{L}\p{N}’]+)/gu)) {
    const pair = new RegExp(`(?<![\\p{L}\\p{N}])${m[1]} ${m[2]}(?![\\p{L}\\p{N}])`, 'gu');
    html = inText(html, (t) => t.replace(pair, `${m[1]}&nbsp;${m[2]}`));
  }
  return html;
}

// The value to store for a block from the Doc's paragraphs, or a problem to report.
function fromDoc(block, paras) {
  if (!paras.length) return { problem: 'is empty: every place on the page needs words' };
  if ('text' in block) {
    if (paras.length > 1) return { problem: 'holds more than one paragraph: this place takes one line' };
    const styled = paras[0].some((r) => r.link || r.bold || r.italic);
    return { value: { text: smartQuotes(paras[0].map((r) => r.text).join('')).replace(/[\u000b\u2028\n]/g, ' ').trim() }, note: styled ? 'links, bold and italics are not shown here, so they were left out' : '' };
  }
  if ('html' in block) {
    if (paras.length > 1) return { problem: 'holds more than one paragraph: this place takes one paragraph' };
    return { value: { html: runsToHtml(paras[0], block.html) } };
  }
  // The old typography is looked for across the whole old block, as paragraphs may have moved.
  return { value: { paras: paras.map((runs) => runsToHtml(runs, block.paras.join(' '))) } };
}

// ---------- Google ----------

const state = () => (fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) : {});
const saveState = (s) => {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, `${JSON.stringify(s, null, 2)}\n`);
};

let accessToken;
async function google(url, { method = 'GET', body, type = 'application/json' } = {}) {
  if (!accessToken) {
    const file = process.env.DEEPREST_GOOGLE_TOKEN || state().token;
    if (!file) throw new Error('No Google token: set "token" in .private/copy-doc.json to the path of an authorised-user token.json');
    const t = JSON.parse(fs.readFileSync(file, 'utf8'));
    const r = await fetch(t.token_uri || 'https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: t.client_id, client_secret: t.client_secret, refresh_token: t.refresh_token, grant_type: 'refresh_token' }),
    });
    accessToken = (await r.json()).access_token;
    if (!accessToken) throw new Error(`Google refused the token (${r.status})`);
  }
  const r = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${accessToken}`, ...(body !== undefined ? { 'content-type': type } : {}) },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${url.split('?')[0]}: ${r.status} ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : {};
}

// Suggestions are read inline, so that any not yet accepted or rejected can be reported.
const readDoc = (id) => google(`https://docs.googleapis.com/v1/documents/${id}?suggestionsViewMode=SUGGESTIONS_INLINE`);

// Elements that hold words but are not text: their words would be lost, so they are reported.
const CHIPS = { person: 'a person chip', richLink: 'a link chip', dateElement: 'a date chip', inlineObjectElement: 'a picture', equation: 'an equation', footnoteReference: 'a footnote', autoText: 'a page number' };

// The Doc as a Map from "<section>.<key>" to paragraphs of runs; the blocks that cannot be read
// as they stand (suggested changes, chips); any problems; and the words outside the tables.
function parseDoc(doc, sections) {
  const found = new Map();
  const unreadable = new Set();
  const problems = [];
  const outside = [];
  const textOf = (p) => (p.elements ?? []).map((e) => e.textRun?.content ?? '').join('').replace(/\n$/, '');
  // A paragraph's runs, the text as it stands (suggested insertions left out), and what is odd in it.
  const runsOf = (p, odd) => {
    const b = runBuilder();
    for (const e of p.elements ?? []) {
      const chip = Object.keys(CHIPS).find((k) => e[k]);
      if (chip) odd.add(CHIPS[chip]);
      const tr = e.textRun;
      if (!tr) continue;
      if (tr.suggestedInsertionIds?.length || tr.suggestedDeletionIds?.length) odd.add('suggested changes not yet accepted or rejected');
      if (tr.suggestedInsertionIds?.length) continue;
      b.push(tr.content.replace(/\n$/, ''), { link: tr.textStyle?.link?.url ?? null, bold: !!tr.textStyle?.bold, italic: !!tr.textStyle?.italic });
    }
    return b.runs;
  };
  let heading = '';
  for (const el of doc.body.content) {
    if (el.paragraph) {
      const text = textOf(el.paragraph).trim();
      if (el.paragraph.paragraphStyle?.namedStyleType === 'HEADING_1') heading = text;
      if (text) outside.push(text.replace(/\s+/g, ' '));
    }
    if (!el.table) continue;
    const section = sections.find((s) => s.name === heading);
    if (!section) {
      problems.push(`a table under the heading “${heading}”, which is not a page of site.copy.json, was not read (keep the page headings as they are)`);
      continue;
    }
    for (const row of el.table.tableRows) {
      const [labelCell, textCell] = row.tableCells;
      const label = labelCell.content.filter((c) => c.paragraph).map((c) => textOf(c.paragraph)).join(' ').replace(/\s+/g, ' ').trim();
      if (label === HEAD[0]) continue;
      const block = section.blocks.find((b) => b.label === label);
      if (!block) {
        problems.push(`${section.name}: the label “${label}” is not one of the page's places, so its words were not read (keep the left-hand labels as they are)`);
        continue;
      }
      const key = `${section.id}.${block.key}`;
      const odd = new Set();
      const paras = (textCell?.content ?? []).filter((c) => c.paragraph).map((c) => runsOf(c.paragraph, odd)).filter((runs) => runs.some((r) => r.text.trim()));
      if ((textCell?.content ?? []).some((c) => c.table)) odd.add('a table');
      if (odd.size) {
        unreadable.add(key);
        problems.push(`${section.name}, ${label}: holds ${[...odd].join(' and ')}, so it was not read; accept or reject suggestions and use plain words, then pull again`);
      }
      found.set(key, paras);
    }
  }
  return { found, unreadable, problems, outside };
}

// Compares the Doc, site.copy.json and the words last synced, block by block. A block with no
// record of the last sync cannot say which side changed, so it is a conflict.
function compare(data, doc, s) {
  const synced = s.synced ?? {};
  const { found, unreadable, problems, outside } = parseDoc(doc, data.sections);
  const known = new Set(s.outside ?? []);
  for (const t of outside) if (!known.has(t)) problems.push(`words outside the tables are not read: “${t.length > 80 ? `${t.slice(0, 80)}…` : t}”`);
  const result = { nick: [], site: [], conflict: [], same: 0, problems };
  for (const sec of data.sections) {
    for (const block of sec.blocks) {
      const key = `${sec.id}.${block.key}`;
      const where = `${sec.name}, ${block.label}`;
      if (!found.has(key)) {
        problems.push(`${where}: not found in the Doc (its row may have been deleted)`);
        continue;
      }
      if (unreadable.has(key)) continue;
      const d = canon(found.get(key));
      const r = canon(blockParas(block));
      const was = synced[key];
      if (d === r) result.same += 1;
      else if (was === undefined) result.conflict.push({ key, where, doc: d, site: r });
      else if (r === was) result.nick.push({ key, where, block, section: sec, paras: found.get(key), from: r, to: d });
      else if (d === was) result.site.push({ key, where, from: d, to: r });
      else result.conflict.push({ key, where, doc: d, site: r });
    }
  }
  return result;
}

// ---------- The Doc's HTML, which Drive converts into a Google Doc ----------

const PEREL = { ink: '#1f1e1d', muted: '#6d665d', line: '#e0d5c6', blush: '#f4dfe2', cream: '#fffbf4', paper: '#f4efe8' };
const SERIF = "font-family:'Source Serif 4',Georgia,serif";
const SANS = "font-family:'Albert Sans',Arial,sans-serif";
const escHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const runsHtml = (runs) =>
  runs
    .map((r) => {
      let t = escHtml(r.text).replace(/\u00a0/g, '&nbsp;').replace(/\n/g, '<br>');
      if (r.bold) t = `<b>${t}</b>`;
      if (r.italic) t = `<i>${t}</i>`;
      return r.link ? `<a href="${escHtml(r.link)}">${t}</a>` : t;
    })
    .join('');

function docHtml(data) {
  const cell = `border:1px solid ${PEREL.line};padding:6pt 8pt;vertical-align:top`;
  const p = (style, html) => `<p style="${SANS};font-size:10.5pt;color:${PEREL.ink};margin:0 0 6pt;${style}">${html}</p>`;
  const sections = data.sections.map((s) => {
    const url = s.id === 'site' ? '' : `${SITE}${s.page && s.page !== '404' ? `${s.page}/` : s.page === '404' ? 'any-missing-address/' : ''}`;
    const rows = s.blocks
      .map((b) => {
        const paras = blockParas(b).map((runs) => p('', runsHtml(runs))).join('');
        return `<tr><td style="${cell};width:30%;background:${PEREL.cream}">${p(`font-size:9pt;color:${PEREL.muted}`, escHtml(b.label))}</td><td style="${cell};width:70%">${paras}</td></tr>`;
      })
      .join('\n');
    return `<h1 style="${SERIF};font-weight:300;font-size:22pt;color:${PEREL.ink};margin:24pt 0 4pt">${escHtml(s.name)}</h1>
${url ? p(`color:${PEREL.muted};font-size:9.5pt`, `<a href="${url}">${url.replace(/^https:\/\//, '')}</a>`) : p(`color:${PEREL.muted};font-size:9.5pt`, 'The header, footer and booking pop-up of every page.')}
<table style="border-collapse:collapse;width:100%"><tr><td style="${cell};width:30%;background:${PEREL.blush}">${p('font-weight:bold;font-size:9pt', HEAD[0])}</td><td style="${cell};width:70%;background:${PEREL.blush}">${p('font-weight:bold;font-size:9pt', HEAD[1])}</td></tr>
${rows}</table>`;
  });
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${DOC_NAME}</title></head><body>
<p style="${SERIF};font-weight:300;font-size:30pt;color:${PEREL.ink};margin:0 0 8pt">${DOC_NAME}</p>
${p('', 'Every word on deepestrest.com, page by page. Change the words in the right-hand column, then ask Claude to <b>push the website text</b>: the site is rebuilt from this Doc and published.')}
${p('', 'The labels on the left say where each piece sits on the page; keep them as they are, as they are how each piece finds its place. Links work as anywhere in Google Docs: select the words, then Insert › Link. A link to a page of deepestrest.com becomes a link to that page.')}
${p(`color:${PEREL.muted}`, 'Not in this Doc: the design, the photograph, the email address and booking link, the privacy policy and the cookie notice. Ask Claude to change those.')}
${sections.join('\n')}
</body></html>`;
}

// What the HTML import does not keep: the page colour, the light serif of the headings, each
// page of the site starting a page of the Doc, and the table's column widths.
async function styleDoc(id) {
  const doc = await readDoc(id);
  const hex = (h) => ({ red: parseInt(h.slice(1, 3), 16) / 255, green: parseInt(h.slice(3, 5), 16) / 255, blue: parseInt(h.slice(5, 7), 16) / 255 });
  const requests = [{ updateDocumentStyle: { documentStyle: { background: { color: { color: { rgbColor: hex(PEREL.paper) } } } }, fields: 'background' } }];
  let headings = 0;
  for (const [n, el] of doc.body.content.entries()) {
    const heading = el.paragraph?.paragraphStyle?.namedStyleType === 'HEADING_1';
    const title = el.paragraph && n === doc.body.content.findIndex((c) => c.paragraph?.elements?.some((e) => e.textRun?.content.trim()));
    if (heading || title) {
      const range = { startIndex: el.startIndex, endIndex: el.endIndex - 1 };
      requests.push({ updateTextStyle: { range, textStyle: { bold: false, weightedFontFamily: { fontFamily: 'Source Serif 4', weight: 300 } }, fields: 'bold,weightedFontFamily' } });
    }
    if (heading && headings++ > 0) requests.push({ updateParagraphStyle: { range: { startIndex: el.startIndex, endIndex: el.endIndex }, paragraphStyle: { pageBreakBefore: true }, fields: 'pageBreakBefore' } });
    if (!el.table) continue;
    for (const [i, w] of [[0, 150], [1, 318]]) {
      requests.push({ updateTableColumnProperties: { tableStartLocation: { index: el.startIndex }, columnIndices: [i], tableColumnProperties: { widthType: 'FIXED_WIDTH', width: { magnitude: w, unit: 'PT' } }, fields: 'widthType,width' } });
    }
  }
  await google(`https://docs.googleapis.com/v1/documents/${id}:batchUpdate`, { method: 'POST', body: { requests, writeControl: { requiredRevisionId: doc.revisionId } } });
}

async function upload(data, { create, folderId, docId }) {
  const html = docHtml(data);
  if (create) {
    const boundary = `deeprest${Date.now()}`;
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
      JSON.stringify({ name: DOC_NAME, mimeType: 'application/vnd.google-apps.document', parents: [folderId] }) +
      `\r\n--${boundary}\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n--${boundary}--`;
    const f = await google('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', { method: 'POST', body, type: `multipart/related; boundary=${boundary}` });
    return f;
  }
  return google(`https://www.googleapis.com/upload/drive/v3/files/${docId}?uploadType=media&fields=id,webViewLink`, { method: 'PATCH', body: html, type: 'text/html; charset=UTF-8' });
}

// Straight after the Doc is written: the words of every block as they now stand in it, and the
// words outside its tables (its title, notes and headings), so anything added there is noticed.
async function recordSynced(s, data) {
  const doc = await readDoc(s.docId);
  const { found, outside } = parseDoc(doc, data.sections);
  s.synced = Object.fromEntries([...found].map(([k, paras]) => [k, canon(paras)]));
  s.outside = outside;
  s.syncedAt = new Date().toISOString();
  s.revisionId = doc.revisionId;
  saveState(s);
}

// Styling changes no words, so a failure leaves the record of the words as it is.
async function tryStyle(id) {
  try {
    await styleDoc(id);
  } catch (e) {
    console.log(`NOTE  the Doc's words are written, but its styling failed (${e.message.slice(0, 160)}); run write again to style it`);
  }
}

// ---------- Commands ----------

const show = (t) => (t.length > 300 ? `${t.slice(0, 300)}…` : t);
function report(c) {
  for (const p of c.problems) console.log(`PROBLEM  ${p}`);
  for (const x of c.nick) console.log(`EDITED IN THE DOC  ${x.where}\n   was: ${show(x.from)}\n   now: ${show(x.to)}`);
  for (const x of c.site) console.log(`CHANGED ON THE SITE SINCE  ${x.where} (write brings the Doc up to date)\n   Doc:  ${show(x.from)}\n   site: ${show(x.to)}`);
  for (const x of c.conflict) console.log(`CONFLICT  ${x.where}: changed in the Doc and on the site; left as the site has it\n   Doc:  ${show(x.doc)}\n   site: ${show(x.site)}`);
  console.log(`${c.nick.length} edited in the Doc, ${c.site.length} changed on the site since, ${c.conflict.length} conflicts, ${c.same} the same, ${c.problems.length} problems.`);
}

const [cmd = 'status', ...flags] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(COPY_FILE, 'utf8'));
copyBlocks(data);
const s = state();

if (cmd === 'create') {
  if (s.docId && !flags.includes('--again')) throw new Error(`The Doc exists already: https://docs.google.com/document/d/${s.docId}/edit (--again makes another)`);
  if (!s.folderId) throw new Error('Set "folderId" in .private/copy-doc.json first');
  const f = await upload(data, { create: true, folderId: s.folderId });
  s.docId = f.id;
  saveState(s);
  await recordSynced(s, data);
  await tryStyle(f.id);
  console.log(`Created ${DOC_NAME}: ${f.webViewLink}`);
} else if (cmd === 'status' || cmd === 'pull' || cmd === 'write') {
  if (!s.docId) throw new Error('No Doc yet: run `node scripts/copy-doc.mjs create`');
  const doc = await readDoc(s.docId);
  const c = compare(data, doc, s);
  report(c);
  if (cmd === 'pull') {
    const pulled = [];
    let notPulled = 0;
    for (const x of c.nick) {
      const r = fromDoc(x.block, x.paras);
      if (r.problem) {
        console.log(`NOT PULLED  ${x.where} ${r.problem}`);
        notPulled += 1;
        continue;
      }
      for (const k of ['text', 'html', 'paras']) delete x.block[k];
      Object.assign(x.block, r.value);
      if (r.note) console.log(`NOTE  ${x.where}: ${r.note}`);
      pulled.push(x);
    }
    if (pulled.length) fs.writeFileSync(COPY_FILE, `${JSON.stringify(data, null, 2)}\n`);
    // The blocks pulled are now in step with the Doc.
    s.synced = s.synced ?? {};
    for (const x of pulled) s.synced[x.key] = x.to;
    s.pulledAt = new Date().toISOString();
    saveState(s);
    console.log(`Pulled ${pulled.length} blocks into site.copy.json${notPulled ? `; ${notPulled} not pulled` : ''}.`);
    if (notPulled || c.problems.length) process.exitCode = 2;
  }
  if (cmd === 'write') {
    if ((c.nick.length || c.conflict.length || c.problems.length) && !flags.includes('--force')) {
      console.log('Not written: the Doc holds edits not yet in site.copy.json, conflicts or problems, and writing would lose them. Pull, or settle them with Nick, first (--force overwrites them).');
      process.exitCode = 1;
    } else {
      const now = await readDoc(s.docId);
      if (now.revisionId !== doc.revisionId) throw new Error('The Doc changed while it was being read: run write again');
      await upload(data, { docId: s.docId });
      await recordSynced(s, data);
      await tryStyle(s.docId);
      console.log(`Rewrote the Doc from site.copy.json: https://docs.google.com/document/d/${s.docId}/edit`);
    }
  }
} else {
  console.log('Commands: status, pull, write [--force], create');
  process.exitCode = 1;
}
