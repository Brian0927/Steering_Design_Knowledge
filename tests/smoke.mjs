// 瀏覽器煙霧測試：file:// 開啟每頁，檢查 console error、widget 掛載、NaN、手機寬度
// 用法：node tests/smoke.mjs [--offline] [--dark] [--only=NN]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
global.window = {};
require(path.join(ROOT, 'assets/js/chapters.js'));
const args = process.argv.slice(2);
const offline = args.includes('--offline');
const dark = args.includes('--dark');
const only = (args.find(a => a.startsWith('--only=')) || '').split('=')[1];
let pages = global.window.SDK_CHAPTERS.filter(c => c.status !== 'todo');
if (only) pages = pages.filter(c => String(c.n) === String(Number(only)));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--allow-file-access-from-files'] });
let failures = 0;
for (const width of [1280, 375]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  if (dark) await ctx.addInitScript(() => localStorage.setItem('sdk-theme', 'dark'));
  if (offline) await ctx.route(/^https?:/, r => r.abort());
  for (const c of pages) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.goto(pathToFileURL(path.join(ROOT, c.file)).href, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const ws = [...document.querySelectorAll('[data-widget]')];
      return {
        empty: ws.filter(w => !w.children.length).map(w => w.dataset.widget),
        missing: ws.filter(w => w.textContent.includes('widget not found')).map(w => w.dataset.widget),
        nan: /\bNaN\b|undefined/.test(document.body.innerText),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    const probs = [...errs];
    if (r.empty.length) probs.push('empty widgets: ' + r.empty);
    if (r.missing.length) probs.push('missing widgets: ' + r.missing);
    if (r.nan) probs.push('page text contains NaN/undefined');
    if (width === 375 && r.overflow > 1) probs.push('horizontal overflow ' + r.overflow + 'px');
    if (probs.length) { failures++; console.log(`FAIL [${width}] ${c.file}\n  ` + probs.join('\n  ')); }
    else console.log(`ok   [${width}] ${c.file}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(failures ? `${failures} failure(s)` : 'smoke passed');
process.exit(failures ? 1 : 0);
