// SDK 核心：widget 註冊表與共用 UI 小工具。必須在所有 widget 檔之前載入。
(function (w) {
  const SDK = (w.SDK = w.SDK || {});
  const registry = (SDK._widgets = SDK._widgets || {});
  SDK.registerWidget = function (name, mount) { registry[name] = mount; };
  SDK.mountWidgets = function (root) {
    (root || document).querySelectorAll('[data-widget]').forEach(el => {
      if (el.dataset.mounted) return;
      el.dataset.mounted = '1';
      el.classList.add('widget');
      const fn = registry[el.dataset.widget];
      if (!fn) { el.innerHTML = '<div class="w-err">widget not found: ' + el.dataset.widget + '</div>'; return; }
      try { fn(el, el.dataset); }
      catch (e) { console.error(e); el.innerHTML += '<div class="w-err">widget error: ' + e.message + '</div>'; }
    });
  };

  const NS = 'http://www.w3.org/2000/svg';
  const ui = (SDK.ui = {});
  /** 建 HTML 元素 */
  ui.el = function (tag, attrs, parent, html) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  /** 建 SVG 元素 */
  ui.s = function (tag, attrs, parent, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  /** 標題＋說明 */
  ui.header = function (parent, title, desc) {
    ui.el('div', { class: 'w-title' }, parent, title);
    if (desc) ui.el('div', { class: 'w-desc' }, parent, desc);
  };
  ui.controls = (parent) => ui.el('div', { class: 'w-controls' }, parent);
  ui.outputs = (parent) => ui.el('div', { class: 'w-out' }, parent);
  /** 滑桿 {label,min,max,step,value,unit,onInput,fmt} → {input,get,set} */
  ui.slider = function (parent, o) {
    const box = ui.el('div', { class: 'w-ctl' }, parent);
    const lab = ui.el('label', {}, box);
    ui.el('span', {}, lab, o.label);
    const val = ui.el('b', {}, lab);
    const inp = ui.el('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1, value: o.value, 'aria-label': o.label }, box);
    const fmt = o.fmt || (v => (+v).toString());
    const show = () => (val.textContent = fmt(+inp.value) + (o.unit ? ' ' + o.unit : ''));
    inp.addEventListener('input', () => { show(); o.onInput && o.onInput(+inp.value); });
    show();
    return { input: inp, get: () => +inp.value, set: v => { inp.value = v; show(); } };
  };
  /** 下拉 {label, options:[[value,text]], value, onChange} */
  ui.select = function (parent, o) {
    const box = ui.el('div', { class: 'w-ctl' }, parent);
    ui.el('label', {}, box, '<span>' + o.label + '</span>');
    const sel = ui.el('select', { 'aria-label': o.label }, box);
    o.options.forEach(([v, t]) => ui.el('option', { value: v }, sel, t));
    if (o.value != null) sel.value = o.value;
    sel.addEventListener('change', () => o.onChange && o.onChange(sel.value));
    return { input: sel, get: () => sel.value, set: v => (sel.value = v) };
  };
  /** 數字輸入 */
  ui.number = function (parent, o) {
    const box = ui.el('div', { class: 'w-ctl' }, parent);
    ui.el('label', {}, box, '<span>' + o.label + '</span><b>' + (o.unit || '') + '</b>');
    const inp = ui.el('input', { type: 'number', value: o.value, step: o.step || 'any', min: o.min ?? '', max: o.max ?? '', 'aria-label': o.label }, box);
    inp.addEventListener('input', () => o.onInput && o.onInput(+inp.value));
    return { input: inp, get: () => +inp.value, set: v => (inp.value = v) };
  };
  /** 按鈕組（單選）{options:[[v,t]], value, onChange} */
  ui.buttons = function (parent, o) {
    const box = ui.el('div', { class: 'w-btns' }, parent);
    let cur = o.value;
    const bs = o.options.map(([v, t]) => {
      const b = ui.el('button', { type: 'button' }, box, t);
      b.addEventListener('click', () => { cur = v; bs.forEach(x => x.classList.toggle('on', x === b)); o.onChange && o.onChange(v); });
      if (v === cur) b.classList.add('on');
      return b;
    });
    return { get: () => cur };
  };
  ui.button = function (parent, text, onClick) {
    const b = ui.el('button', { type: 'button' }, parent, text);
    b.addEventListener('click', onClick);
    return b;
  };
  /** 數值讀出 */
  ui.readout = function (parent, label) {
    const box = ui.el('div', { class: 'w-read' }, parent);
    ui.el('span', {}, box, label);
    const b = ui.el('b', {}, box, '–');
    return { set: t => (b.textContent = t), el: box };
  };
  /** 警告列：set(null) 隱藏；set(text, good) */
  ui.warn = function (parent) {
    const d = ui.el('div', { class: 'w-warn', role: 'status' }, parent);
    return { set: (t, good) => { d.textContent = t || ''; d.classList.toggle('show', !!t); d.classList.toggle('good', !!good); } };
  };
  /** 回應式 SVG 畫布 */
  ui.svg = function (parent, w, h) {
    return ui.s('svg', { viewBox: `0 0 ${w} ${h}`, class: 'w-svg', role: 'img' }, parent);
  };
  /** 讀 CSS 變數顏色，例 ui.c('accent') */
  ui.c = function (name) { return 'var(--' + name + ')'; };
  ui.clear = function (node) { while (node.firstChild) node.removeChild(node.firstChild); };
  /** 數字格式：有效位數 */
  ui.f = function (v, d) { if (!isFinite(v)) return '—'; return (+v).toFixed(d == null ? 2 : d); };
  /** 動畫迴圈，回傳 stop()；只有在畫面中才跑 */
  ui.loop = function (el, fn) {
    let raf, last = performance.now(), visible = true, t = 0;
    if ('IntersectionObserver' in w) new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
    const step = now => { const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; if (visible) { t += dt; fn(t, dt); } raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  };
  /** 畫箭頭（含箭頭頭） */
  ui.arrow = function (g, x1, y1, x2, y2, color, width) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8 + (width || 2) * 1.5;
    ui.s('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': width || 2 }, g);
    ui.s('path', { d: `M${x2},${y2} L${x2 - L * Math.cos(a - 0.4)},${y2 - L * Math.sin(a - 0.4)} L${x2 - L * Math.cos(a + 0.4)},${y2 - L * Math.sin(a + 0.4)}Z`, fill: color }, g);
  };
  /** 點陣轉 path */
  ui.path = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ',' + p[1].toFixed(2)).join('');
})(window);
