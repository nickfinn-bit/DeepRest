// Publishes the site from this laptop without git, as on 12 December 2026: every file that
// differs from GitHub's main is uploaded through the website's "Upload files" page, in the
// owner's Chrome signed in to GitHub, one commit per folder; then the "Publish to GitHub Pages"
// workflow is started there, and this waits for it and checks the live pages against dist/.
//   node scripts/publish-web.mjs --dry-run     list what differs from main, upload nothing
//   node scripts/publish-web.mjs [--message="why"] [--with-verification] [--port=9222] [--no-workflow]
// Text files go up with LF endings, as the repository stores them. verification/ is left out
// unless asked for. Files on GitHub that are not here are listed, never deleted.
// Build first (npm run build) and run the checks you need: the workflow builds main again with
// --strict, and the live check compares what it published with dist/.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const REPO = 'nickfinn-bit/DeepRest';
const opt = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const flag = (name) => process.argv.includes(`--${name}`);
const PORT = opt('port', '9222');
const MESSAGE = opt('message', 'Website update');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const IGNORE_DIRS = new Set(['node_modules', 'dist', 'build', 'out', '.next', '.private', '.tools', '.git', '.vscode', '.idea']);
const TEXT = /\.(md|mjs|cjs|js|json|css|html|svg|txt|yml|yaml|xml)$/i;
const blobSha = (data) => crypto.createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${data.length}\0`), data])).digest('hex');

async function remoteTree() {
  const r = await fetch(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`, { headers: { accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(`GitHub tree: ${r.status} ${await r.text()}`);
  const t = await r.json();
  if (t.truncated) throw new Error('GitHub truncated the tree listing');
  return new Map(t.tree.filter((e) => e.type === 'blob').map((e) => [e.path, e.sha]));
}

function localFiles() {
  const files = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      if (e.isDirectory()) {
        if (!IGNORE_DIRS.has(e.name) && (flag('with-verification') || rel !== 'verification')) walk(full);
      } else if (!/\.log$|^\.env|^(Thumbs\.db|\.DS_Store)$/.test(e.name) && rel !== '.claude/settings.local.json') {
        let data = fs.readFileSync(full);
        if (TEXT.test(e.name)) data = Buffer.from(data.toString('utf8').replace(/\r\n/g, '\n'));
        files.push({ rel, data });
      }
    }
  };
  walk(ROOT);
  return files;
}

// Build first, so dist/ (which the live check compares with) and PLACEHOLDERS.md are this source's.
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], { stdio: 'inherit' });

const api = async (p) => {
  const r = await fetch(`https://api.github.com/repos/${REPO}${p}`, { headers: { accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(`GitHub ${p}: ${r.status}`);
  return r.json();
};
const remote = await remoteTree();
const local = localFiles();
const changed = local.filter((f) => remote.get(f.rel) !== blobSha(f.data));
const localSet = new Set(local.map((f) => f.rel));
const remoteOnly = [...remote.keys()].filter((p) => !localSet.has(p) && (flag('with-verification') || !p.startsWith('verification/')));
const groups = new Map();
for (const f of changed) {
  const dir = path.posix.dirname(f.rel) === '.' ? '' : path.posix.dirname(f.rel);
  if (!groups.has(dir)) groups.set(dir, []);
  groups.get(dir).push(f);
}
for (const [dir, fs_] of groups) console.log(`${dir || '(top level)'}: ${fs_.map((f) => `${path.posix.basename(f.rel)}${remote.has(f.rel) ? '' : ' (new)'}`).join(', ')}`);
console.log(`${changed.length} files differ from main, in ${groups.size} folders.`);
if (remoteOnly.length) console.log(`On GitHub but not here (left alone): ${remoteOnly.join(', ')}`);
if (!flag('dry-run')) await publish();

async function publish() {
  // Stage LF copies outside the repository, as the upload page takes files from disk.
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'deeprest-publish-'));
  for (const f of changed) {
    const dst = path.join(stage, f.rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, f.data);
    f.staged = dst;
  }

  const puppeteer = (await import('puppeteer')).default;
  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${PORT}`, defaultViewport: null });
  const page = await browser.newPage();
  try {
    await page.bringToFront();
    await page.goto(`https://github.com/${REPO}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    const login = await page.evaluate(() => document.querySelector('meta[name="user-login"]')?.content || '');
    if (login !== REPO.split('/')[0]) throw new Error(`Chrome on ${PORT} is not signed in to GitHub as ${REPO.split('/')[0]} (found "${login}"): signing in is the owner's step`);

    for (const [dir, files] of groups) {
      await page.goto(`https://github.com/${REPO}/upload/main${dir ? `/${dir}` : ''}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
      const input = await page.waitForSelector('#upload-manifest-files-input', { timeout: 30000 });
      await input.uploadFile(...files.map((f) => f.staged));
      const names = files.map((f) => path.posix.basename(f.rel));
      let state;
      for (let i = 0; i < 240; i++) {
        await sleep(1000);
        state = await page.evaluate((names) => {
          const text = document.body.innerText;
          const btn = [...document.querySelectorAll('button')].find((b) => b.innerText.trim() === 'Commit changes');
          return { seen: names.filter((n) => text.includes(n)).length, ready: btn ? !btn.disabled : false };
        }, names);
        if (state.seen === names.length && state.ready) break;
      }
      if (!(state.seen === names.length && state.ready)) throw new Error(`${dir || 'top level'}: the upload page did not take the files (${JSON.stringify(state)})`);
      await sleep(2500);
      await page.$eval('#commit-summary-input', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, `${MESSAGE}: ${dir || 'top-level files'}`);
      await page.$eval('#commit-description-textarea', (el) => {
        el.value = 'Uploaded through the GitHub website by scripts/publish-web.mjs, from the DeepRest working tree on the laptop (which does not use git). Text files with LF endings.';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await page.$eval('input[name="commit-choice"][value="direct"]', (el) => el.click());
      const btn = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find((b) => b.innerText.trim() === 'Commit changes'));
      await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 180000 }), btn.asElement().click()]);
      console.log(`Committed ${names.length} files in ${dir || 'the top level'}.`);
    }

    // Every uploaded file is now on main as it is here.
    if (changed.length) {
      let off = [];
      for (let i = 0; i < 6; i++) {
        const after = await remoteTree();
        off = changed.filter((f) => after.get(f.rel) !== blobSha(f.data)).map((f) => f.rel);
        if (!off.length) break;
        await sleep(5000);
      }
      if (off.length) throw new Error(`Not on main as uploaded: ${off.join(', ')}`);
      console.log('main now holds every uploaded file as it is here.');
    }

    if (!flag('no-workflow')) {
      // The run to wait for is the first of this workflow after the newest one now, on main as it now is.
      const before = Math.max(0, ...(await api('/actions/workflows/publish.yml/runs?per_page=5')).workflow_runs.map((w) => w.id));
      const head = (await api('/commits/main')).sha;
      await page.goto(`https://github.com/${REPO}/actions/workflows/publish.yml`, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await sleep(3000);
      const open = await page.evaluateHandle(() => [...document.querySelectorAll('button, summary')].find((b) => b.innerText.trim() === 'Run workflow' && b.offsetParent !== null));
      if (!open.asElement()) throw new Error('No "Run workflow" button on the workflow page');
      await open.asElement().click();
      await sleep(2500);
      const run = await page.evaluateHandle(() => {
        const scope = document.querySelector('details[open]') || document.querySelector('[role=dialog]') || document;
        const b = [...scope.querySelectorAll('button')].filter((x) => x.innerText.trim() === 'Run workflow' && x.offsetParent !== null);
        return b[b.length - 1];
      });
      await run.asElement().click();
      console.log('Started the "Publish to GitHub Pages" workflow; waiting for it.');
      let last;
      for (let i = 0; i < 60; i++) {
        await sleep(20000);
        const runs = await api('/actions/workflows/publish.yml/runs?per_page=5').catch(() => null);
        last = runs?.workflow_runs.filter((w) => w.id > before).sort((a, b) => a.id - b.id)[0] ?? last;
        if (last?.status === 'completed') break;
      }
      if (last?.status !== 'completed') throw new Error(`The workflow did not finish in 20 minutes: ${last?.html_url ?? 'no run found'}`);
      if (last.head_sha !== head) throw new Error(`The workflow ran on ${last.head_sha}, not main's ${head}: ${last.html_url}`);
      console.log(`Workflow ${last.conclusion}: ${last.html_url}`);
      if (last.conclusion !== 'success') throw new Error('The workflow failed; the live site is unchanged');
    }
  } finally {
    await page.close();
    browser.disconnect();
    fs.rmSync(stage, { recursive: true, force: true });
  }

  // The live pages against dist/: GitHub Pages' cache can lag by up to 10 minutes.
  if (!flag('no-workflow')) {
    for (let i = 0; i < 8; i++) {
      try {
        execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'verify', 'live.mjs')], { stdio: 'pipe' });
        console.log('Live: every page matches dist/ (scripts/verify/live.mjs passes).');
        break;
      } catch (e) {
        if (i === 7) {
          console.log(e.stdout?.toString().split('\n').filter((l) => l.startsWith('FAIL')).join('\n'));
          throw new Error('The live site does not match dist/ after 10 minutes');
        }
        await sleep(75000);
      }
    }
  }
}
