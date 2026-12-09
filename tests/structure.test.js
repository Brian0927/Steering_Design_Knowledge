// 結構測試：每章必要區塊、widget 註冊、相對連結、外部連結數、widget 數下限
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'assets/js/chapters.js'));
const CH = global.window.SDK_CHAPTERS;
const KEY = [2, 4, 5, 6, 7, 8, 9];
const REQUIRED = ['concept', 'formula', 'checklist', 'pitfalls', 'further'];

function registeredWidgets() {
  const dir = path.join(ROOT, 'assets/js/widgets');
  const names = new Set();
  for (const f of fs.readdirSync(dir)) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/registerWidget\(\s*['"]([\w-]+)['"]/g)) names.add(m[1]);
  }
  return names;
}

test('chapters registry has 16 entries numbered 0..15', () => {
  assert.strictEqual(CH.length, 16);
  CH.forEach((c, i) => assert.strictEqual(c.n, i));
});

const ready = () => CH.filter(c => c.status !== 'todo');

test('every ready page exists', () => {
  for (const c of ready()) assert.ok(fs.existsSync(path.join(ROOT, c.file)), c.file);
});

test('every ready chapter (n>0) has the five required sections', () => {
  for (const c of ready().filter(c => c.n > 0)) {
    const html = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
    for (const cls of REQUIRED) assert.match(html, new RegExp(`class="[^"]*\\b${cls}\\b`), `${c.file} missing .${cls}`);
  }
});

test('every data-widget name is registered', () => {
  const names = registeredWidgets();
  for (const c of ready()) {
    const html = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
    for (const m of html.matchAll(/data-widget="([\w-]+)"/g)) assert.ok(names.has(m[1]), `${c.file}: ${m[1]}`);
  }
});

test('relative links and scripts resolve', () => {
  for (const c of ready()) {
    const html = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
    const base = path.dirname(path.join(ROOT, c.file));
    for (const m of html.matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) {
      if (!m[1]) continue;
      assert.ok(fs.existsSync(path.join(base, m[1])), `${c.file} -> ${m[1]}`);
    }
  }
});

test('further-reading has >=2 external links per chapter', () => {
  for (const c of ready().filter(c => c.n > 0)) {
    const html = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
    const sec = html.split('class="further')[1] || '';
    const n = (sec.match(/href="https?:\/\//g) || []).length;
    assert.ok(n >= 2, `${c.file} has ${n}`);
  }
});

test('widget count meets minimum (key chapters >=3, others >=1)', () => {
  for (const c of ready()) {
    const html = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
    const n = (html.match(/data-widget="/g) || []).length;
    const min = KEY.includes(c.n) ? 3 : 1;
    assert.ok(n >= min, `${c.file} has ${n} widgets, needs ${min}`);
  }
});

test('search index is generated, up to date and included before site.js on every page', () => {
  const { buildIndex } = require(path.join(__dirname, '../tools/build-index.cjs'));
  const file = path.join(__dirname, '../assets/js/search-index.js');
  assert.ok(fs.existsSync(file), 'assets/js/search-index.js missing — run node tools/build-index.cjs');
  assert.strictEqual(fs.readFileSync(file, 'utf8'), buildIndex(), 'search-index.js is stale — rerun node tools/build-index.cjs');
  const pages = ['index.html', ...fs.readdirSync(path.join(__dirname, '../chapters')).map(f => 'chapters/' + f)];
  for (const p of pages) {
    const html = fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
    const i = html.indexOf('search-index.js'), j = html.indexOf('site.js"');
    assert.ok(i > 0 && i < j, p + ' must include search-index.js before site.js');
  }
});

test('ch10 washer bearing-area criterion reads A_p ≥ F_max / p_G', () => {
  const html = fs.readFileSync(path.join(__dirname, '../chapters/10-washers-bushings.html'), 'utf8');
  assert.ok(html.includes('\\ge \\frac{F_{max}}{p_G}'), 'expected A_p \\ge F_max/p_G');
  assert.ok(!html.includes('\\le \\frac{F_{max}}{p_G}'));
});

test('FS rule summaries: T 2.8.9 names stationary steering parts; ch01 free-play row points to ch02 budget', () => {
  const ch14 = fs.readFileSync(path.join(__dirname, '../chapters/14-inspection.html'), 'utf8');
  assert.ok(ch14.includes('所有靜止的轉向零件須在翻滾保護包絡內'));
  const ch01 = fs.readFileSync(path.join(__dirname, '../chapters/01-overview.html'), 'utf8');
  assert.ok(ch01.includes('間隙預算、剛性設計（第 2、14 章）'));
});

test('every h2 section (except 延伸學習) has at least one interactive widget', () => {
  const dir = path.join(__dirname, '../chapters');
  const missing = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    s.split(/(?=<h2 id=")/).slice(1).forEach(part => {
      const id = part.match(/<h2 id="([^"]+)"/)[1];
      if (id !== 'further' && !part.includes('data-widget=')) missing.push(f + '#' + id);
    });
  }
  assert.deepStrictEqual(missing, []);
});
