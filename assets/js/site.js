// 全站外框：頂欄、側欄、本頁目錄、上下章、搜尋、主題切換、KaTeX、widget 掛載。最後載入。
(function (w, d) {
  const SDK = w.SDK;
  const CH = w.SDK_CHAPTERS || [];
  const root = d.body.dataset.root || './';
  const curN = +(d.body.dataset.chapter || 0);
  const ui = SDK.ui;
  const href = c => root + c.file;

  // 主題
  const setTheme = t => { d.documentElement.dataset.theme = t; try { localStorage.setItem('sdk-theme', t); } catch (e) {} };

  // 頂欄
  const top = ui.el('header', { class: 'topbar' });
  const menu = ui.el('button', { class: 'menu-btn', type: 'button', 'aria-label': '章節選單' }, top, '☰');
  menu.addEventListener('click', () => d.body.classList.toggle('nav-open'));
  ui.el('a', { class: 'brand', href: root + 'index.html' }, top, '轉向設計<span>知識庫</span>');
  ui.el('div', { class: 'spacer' }, top);
  const sbox = ui.el('div', { class: 'search' }, top);
  const sin = ui.el('input', { type: 'search', placeholder: '搜尋名詞，例：H7、節圓', 'aria-label': '搜尋' }, sbox);
  const sres = ui.el('div', { class: 'results' }, sbox);
  const tbtn = ui.el('button', { type: 'button', 'aria-label': '切換深淺色' }, top, '🌓');
  tbtn.addEventListener('click', () => setTheme(d.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  d.body.prepend(top);

  // 版面
  const main = d.querySelector('main');
  const layout = ui.el('div', { class: 'layout' });
  main.parentNode.insertBefore(layout, main);
  const side = ui.el('nav', { class: 'sidebar', 'aria-label': '章節' }, layout);
  layout.appendChild(main);
  const toc = ui.el('aside', { class: 'toc' }, layout);

  const groups = [[0, '開始'], [1, '系統與規則'], [2, '齒輪'], [5, '軸與軸承'], [7, '公差'], [9, '鎖固與零件'], [11, '製造'], [13, '材料與驗證'], [15, '速查']];
  CH.forEach(c => {
    const g = groups.find(x => x[0] === c.n);
    if (g) ui.el('h4', {}, side, g[1]);
    const a = ui.el('a', { href: href(c), class: (c.n === curN ? 'current ' : '') + (c.status === 'todo' ? 'todo' : '') }, side);
    ui.el('span', { class: 'num' }, a, String(c.n).padStart(2, '0'));
    ui.el('span', {}, a, c.title);
  });
  d.addEventListener('click', e => { if (d.body.classList.contains('nav-open') && !side.contains(e.target) && e.target !== menu) d.body.classList.remove('nav-open'); });

  // 本頁目錄
  const art = main.querySelector('article') || main;
  const hs = [...art.querySelectorAll('h2, h3')];
  if (hs.length) {
    ui.el('b', {}, toc, '本頁內容');
    hs.forEach((h, i) => {
      if (!h.id) h.id = 'sec-' + i;
      ui.el('a', { href: '#' + h.id, class: h.tagName.toLowerCase() }, toc, h.textContent);
    });
    if ('IntersectionObserver' in w) {
      const links = [...toc.querySelectorAll('a')];
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }), { rootMargin: '0px 0px -75% 0px' });
      hs.forEach(h => io.observe(h));
    }
  }

  // 上一章 / 下一章
  if (curN > 0 || d.body.dataset.pager === 'on') {
    const ready = CH.filter(c => c.status !== 'todo');
    const i = ready.findIndex(c => c.n === curN);
    const pager = ui.el('nav', { class: 'pager' }, art);
    const prev = ready[i - 1], next = ready[i + 1];
    if (prev) ui.el('a', { href: href(prev), class: 'prev' }, pager, `<small>← 上一章</small>${prev.n}. ${prev.title}`);
    else ui.el('span', {}, pager);
    if (next) ui.el('a', { href: href(next), class: 'next' }, pager, `<small>下一章 →</small>${next.n}. ${next.title}`);
  }

  // 搜尋：章節標題、關鍵字、(若有) SDK_SEARCH 標題索引
  const idx = [];
  CH.filter(c => c.status !== 'todo').forEach(c => {
    idx.push({ t: c.title, s: c.en, u: href(c), k: (c.title + ' ' + c.en + ' ' + c.keywords.join(' ')).toLowerCase() });
  });
  (w.SDK_SEARCH || []).forEach(e => {
    const c = CH.find(x => x.n === e.n);
    if (c && c.status !== 'todo') idx.push({ t: e.h, s: c.n + '. ' + c.title, u: href(c) + '#' + e.id, k: (e.h + ' ' + (e.k || '')).toLowerCase() });
  });
  let active = -1;
  const run = () => {
    const q = sin.value.trim().toLowerCase();
    ui.clear(sres); active = -1;
    if (!q) { sres.style.display = 'none'; return; }
    const terms = q.split(/\s+/);
    const hits = idx.filter(e => terms.every(t => e.k.includes(t))).slice(0, 30);
    if (!hits.length) ui.el('a', {}, sres, '<small>找不到符合的內容</small>');
    hits.forEach(h => ui.el('a', { href: h.u }, sres, `${h.t}<small>${h.s}</small>`));
    sres.style.display = 'block';
  };
  sin.addEventListener('input', run);
  sin.addEventListener('keydown', e => {
    const as = [...sres.querySelectorAll('a[href]')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); active = Math.max(0, Math.min(as.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1)));
      as.forEach((a, i) => a.classList.toggle('active', i === active));
    } else if (e.key === 'Enter' && as.length) { w.location.href = as[Math.max(0, active)].href; }
    else if (e.key === 'Escape') { sin.value = ''; run(); }
  });
  d.addEventListener('click', e => { if (!sbox.contains(e.target)) sres.style.display = 'none'; });

  // widgets
  SDK.mountWidgets(d);

  // KaTeX（CDN 失敗時保留原始 TeX）
  const math = () => {
    if (w.renderMathInElement) {
      try {
        w.renderMathInElement(art, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
      } catch (e) { console.warn(e); }
    }
  };
  if (d.readyState === 'complete') math(); else w.addEventListener('load', math);
})(window, document);
