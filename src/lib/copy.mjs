// The words of every page, from site.copy.json, which Nick edits through the Google Doc
// "DeepRest website text" (README.md, Website text). The pages hold the structure; this file
// holds the words. The build stops on a key the file lacks, and on a block no page shows, so
// the file, the Doc and the pages cannot drift apart.
import { esc } from './facts.mjs';
import { ext } from './ui.mjs';

export const KINDS = ['text', 'html', 'paras'];

// Every block of the file, as a Map from "<section>.<key>" to the block.
export function copyBlocks(data) {
  const blocks = new Map();
  for (const s of data.sections) {
    for (const b of s.blocks) {
      const key = `${s.id}.${b.key}`;
      if (blocks.has(key)) throw new Error(`site.copy.json: "${key}" appears twice`);
      if (KINDS.filter((k) => k in b).length !== 1) throw new Error(`site.copy.json: "${key}" needs exactly one of ${KINDS.join(', ')}`);
      blocks.set(key, b);
    }
  }
  return blocks;
}

// A page's own links: "@slug" or "@slug#part" becomes the link from where the page sits; any
// other https link becomes an external link, marked with its icon for every reader.
export const resolveLinks = (html, href) =>
  html
    .replace(/href="@([\w-]*)(#[\w-]+)?"/g, (m, slug, part = '') => `href="${href(slug)}${part}"`)
    .replace(/<a href="(https?:\/\/[^"]+)">([^<]*)<\/a>/g, (m, url, text) => ext(url, text));

export function loadCopy(data) {
  const blocks = copyBlocks(data);
  const used = new Set();
  const get = (key, kind) => {
    const b = blocks.get(key);
    if (!b) throw new Error(`site.copy.json has no "${key}"`);
    if (!(kind in b)) throw new Error(`site.copy.json: "${key}" holds ${KINDS.find((k) => k in b)}, not ${kind}`);
    used.add(key);
    return b[kind];
  };
  return {
    // Blocks no page has shown: the build refuses to finish while there are any.
    unused: () => [...blocks.keys()].filter((k) => !used.has(k)),
    // The words for one page. C(key) is one paragraph's inline HTML; C.text(key) plain text for
    // HTML; C.plain(key) plain text as it is, for titles and attributes; C.paras(key) the
    // paragraphs, each in <p>, joined as the page's markup sets them.
    forPage(href) {
      const C = (key) => resolveLinks(get(key, 'html'), href);
      C.text = (key) => esc(get(key, 'text'));
      C.plain = (key) => get(key, 'text');
      C.paras = (key, join = '\n    ') => get(key, 'paras').map((p) => `<p>${resolveLinks(p, href)}</p>`).join(join);
      return C;
    },
  };
}
