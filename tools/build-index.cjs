#!/usr/bin/env node
// 產生 assets/js/search-index.js：各章 h2/h3 標題＋段落前段文字，供頂端搜尋使用。
// 用法：node tools/build-index.cjs
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/\\\(|\\\)|\$\$/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
function buildIndex() {
  const dir = path.join(ROOT, 'chapters');
  const out = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html')).sort()) {
    const n = parseInt(f, 10);
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    const re = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>([\s\S]*?)(?=<h[23] |<\/article>)/g;
    let m;
    while ((m = re.exec(html))) {
      const h = strip(m[3]);
      const k = strip(m[4]).slice(0, 160);
      out.push({ n, h, id: m[2], k });
    }
  }
  return '// 自動產生，請勿手動編輯：node tools/build-index.cjs\nwindow.SDK_SEARCH = ' + JSON.stringify(out) + ';\n';
}
if (require.main === module) {
  fs.writeFileSync(path.join(ROOT, 'assets/js/search-index.js'), buildIndex());
  console.log('wrote assets/js/search-index.js');
}
module.exports = { buildIndex };
