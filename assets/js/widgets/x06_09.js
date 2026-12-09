// 補充互動圖：第 6–9 章
(function () {
  const ui = SDK.ui;

  // ---------- 6：軸承結構 ----------
  const BP = [['outer', '外環 outer ring', '裝在座孔內；靜止環通常較鬆配合'], ['inner', '內環 inner ring', '裝在軸上；旋轉環通常緊配合'], ['ball', '滾動體 rolling element', '滾珠或滾子，在滾道上滾動'], ['cage', '保持器 cage', '讓滾動體等距、不互相摩擦'], ['seal', '密封 seal (2RS)', '擋灰與留住潤滑脂；Z 為鐵蓋、RS 為橡膠'], ['chamfer', '倒角 r_s', '軸肩圓角必須比它小']];
  SDK.registerWidget('bearingAnatomy', function (el) {
    ui.header(el, '滾珠軸承構造', '內環轉動時，保持器（與滾珠公轉）只以約 40% 的速度跟著轉。點部位名稱看說明。');
    const svg = ui.svg(el, 760, 290), c = ui.controls(el);
    const desc = ui.el('p', { class: 'small' }, el);
    const P = { k: 'ball', run: true };
    ui.buttons(c, { options: BP.map(b => [b[0], b[1].split(' ')[0]]), value: 'ball', onChange: v => { P.k = v; } });
    ui.button(c, '⏯ 轉動', () => (P.run = !P.run));
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const cx = 150, cy = 145, hl = k => P.k === k ? ui.c('warn') : ui.c('metaldark');
      ui.s('circle', { cx, cy, r: 120, fill: ui.c('metal'), stroke: hl('outer'), 'stroke-width': P.k === 'outer' ? 4 : 1.5 }, g);
      ui.s('circle', { cx, cy, r: 100, fill: ui.c('panel2') }, g);
      ui.s('circle', { cx, cy, r: 82, fill: 'none', stroke: hl('cage'), 'stroke-width': P.k === 'cage' ? 6 : 3, opacity: .7 }, g);
      const n = 9, wc = t * 0.4;
      for (let k = 0; k < n; k++) { const a = wc + k * 2 * Math.PI / n; ui.s('circle', { cx: cx + 82 * Math.cos(a), cy: cy + 82 * Math.sin(a), r: 15, fill: ui.c('metal2'), stroke: hl('ball'), 'stroke-width': P.k === 'ball' ? 3 : 1.5 }, g); }
      ui.s('circle', { cx, cy, r: 64, fill: ui.c('metal'), stroke: hl('inner'), 'stroke-width': P.k === 'inner' ? 4 : 1.5 }, g);
      ui.s('circle', { cx, cy, r: 42, fill: ui.c('panel2'), stroke: ui.c('metaldark') }, g);
      ui.s('line', { x1: cx, y1: cy, x2: cx + 64 * Math.cos(t), y2: cy + 64 * Math.sin(t), stroke: ui.c('accent'), 'stroke-width': 3 }, g);
      // 剖面
      const x0 = 420, y0 = 40, W = 120, H = 210;
      const sec = (x, y, w, h, k) => ui.s('rect', { x, y, width: w, height: h, rx: 6, fill: ui.c('metal'), stroke: hl(k), 'stroke-width': P.k === k || P.k === 'chamfer' ? 3 : 1.5 }, g);
      sec(x0, y0, W, 40, 'outer'); sec(x0, y0 + H - 40, W, 40, 'inner');
      ui.s('circle', { cx: x0 + W / 2, cy: y0 + H / 2, r: 50, fill: ui.c('metal2'), stroke: hl('ball'), 'stroke-width': P.k === 'ball' ? 3 : 1.5 }, g);
      ui.s('rect', { x: x0 + W / 2 - 56, y: y0 + H / 2 - 8, width: 112, height: 16, fill: 'none', stroke: hl('cage'), 'stroke-width': 2 }, g);
      [x0 + 4, x0 + W - 10].forEach(x => ui.s('rect', { x, y: y0 + 44, width: 6, height: H - 88, fill: P.k === 'seal' ? ui.c('warn') : ui.c('muted') }, g));
      ui.s('text', { x: x0 + W + 16, y: y0 + 24, 'font-size': 12 }, g, '外環');
      ui.s('text', { x: x0 + W + 16, y: y0 + H - 16, 'font-size': 12 }, g, '內環（貼軸）');
      ui.s('text', { x: x0, y: y0 + H + 30, 'font-size': 11, fill: ui.c('muted') }, g, '剖面（上半）');
      const b = BP.find(b => b[0] === P.k); desc.textContent = b[1] + '：' + b[2];
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt * 1.5; draw(); });
    draw();
  });

  // ---------- 6：固定端／浮動端 ----------
  SDK.registerWidget('bearingMount', function (el) {
    ui.header(el, '固定端與浮動端：軸受熱伸長', '鋼軸比鋁殼熱時伸長不同。兩端都軸向鎖死，熱差會把軸承「擠」出額外軸向力；一端浮動就沒有。');
    const svg = ui.svg(el, 760, 220), c = ui.controls(el), o = ui.outputs(el);
    const P = { dT: 40, L: 200, mode: 'float' };
    ui.buttons(c, { options: [['float', '固定端＋浮動端'], ['locked', '兩端都鎖死']], value: 'float', onChange: v => { P.mode = v; draw(); } });
    ui.slider(c, { label: '溫差 ΔT', min: 0, max: 80, value: 40, unit: 'K', onInput: v => { P.dT = v; draw(); } });
    ui.slider(c, { label: '軸承跨距 L', min: 50, max: 400, step: 10, value: 200, unit: 'mm', onInput: v => { P.L = v; draw(); } });
    const rD = ui.readout(o, '鋁殼比鋼軸多伸長'), rF = ui.readout(o, '額外軸向力（估）');
    const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const d = P.L * (23e-6 - 12e-6) * P.dT, ex = d * 2000;
      ui.s('rect', { x: 60, y: 60, width: 620 + ex, height: 100, fill: ui.c('metal'), opacity: .5, stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: 40, y: 98, width: 680, height: 24, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      [[100, true], [600 + (P.mode === 'float' ? ex : 0), P.mode === 'locked']].forEach(([x, fixed], i) => {
        ui.s('rect', { x, y: 70, width: 40, height: 80, rx: 6, fill: ui.c('accent'), opacity: .5, stroke: ui.c('accent') }, g);
        ui.s('text', { x: x + 20, y: 185, 'text-anchor': 'middle', 'font-size': 12 }, g, i === 0 ? '固定端' : fixed ? '固定端' : '浮動端（可軸向滑）');
        if (i === 1 && P.mode === 'locked' && P.dT) { ui.arrow(g, x + 70, 110, x + 44, 110, ui.c('warn'), 3); ui.arrow(g, x - 30, 110, x - 4, 110, ui.c('warn'), 3); }
      });
      const F = P.mode === 'locked' ? d * 20000 : 0;
      ui.s('text', { x: 60, y: 40, 'font-size': 11, fill: ui.c('muted') }, g, '殼體伸長量放大 ×2000 顯示');
      rD.set((d * 1000).toFixed(1) + ' µm'); rF.set(P.mode === 'locked' ? '≈ ' + F.toFixed(0) + ' N（示意，取軸承軸向剛性 20 N/µm）' : '0（浮動端吸收）');
      w.set(P.mode === 'locked' && F > 300 ? '兩端鎖死：熱差變成軸承的額外軸向預壓，轉動變緊、壽命下降。' : '一端固定、一端浮動是標準做法；短跨距、角接觸成對時才用兩端預壓。', P.mode === 'float' || F <= 300);
    }
    draw();
  });

  // ---------- 7：公差與成本 ----------
  SDK.registerWidget('toleranceCost', function (el) {
    ui.header(el, '公差越緊，成本越高', '同一個 Ø20 尺寸，拉動 IT 等級看公差帶寬度與相對加工成本（指數上升，示意）。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { it: 7 };
    ui.slider(c, { label: 'IT 等級', min: 4, max: 11, value: 7, onInput: v => { P.it = v; draw(); } });
    const rT = ui.readout(o, '公差（Ø20）'), rP = ui.readout(o, '對應加工'), rC = ui.readout(o, '相對成本');
    const g = ui.s('g', {}, svg);
    const cost = it => Math.pow(1.6, 11 - it);
    function draw() {
      ui.clear(g);
      const ox = 60, oy = 200, W = 380, H = 160, X = it => ox + (it - 4) / 7 * W, Y = v => oy - Math.log(v) / Math.log(cost(4)) * H;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g); ui.s('line', { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: ui.c('line') }, g);
      ui.s('path', { d: ui.path(Array.from({ length: 71 }, (_, k) => { const it = 4 + k / 10; return [X(it), Y(cost(it))]; })), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2.5 }, g);
      for (let it = 4; it <= 11; it++) ui.s('text', { x: X(it), y: oy + 16, 'text-anchor': 'middle', 'font-size': 11 }, g, 'IT' + it);
      ui.s('circle', { cx: X(P.it), cy: Y(cost(P.it)), r: 7, fill: ui.c('warn') }, g);
      ui.s('text', { x: ox, y: 28, 'font-size': 12, fill: ui.c('muted') }, g, '相對成本（對數，示意）');
      const T = SDK.fits.itTolerance(20, P.it);
      ui.s('rect', { x: 520, y: 120 - T * 2, width: 160, height: Math.max(2, T * 4), fill: ui.c('accent2'), opacity: .4, stroke: ui.c('accent2') }, g);
      ui.s('text', { x: 600, y: 60, 'text-anchor': 'middle', 'font-size': 12 }, g, '公差帶寬（×4 px/µm）');
      const proc = P.it <= 5 ? '研磨、搪磨' : P.it <= 7 ? '精車、精搪、鉸孔' : P.it <= 9 ? '一般 CNC 車銑' : '粗加工、鑽孔';
      rT.set(T + ' µm'); rP.set(proc); rC.set('×' + cost(P.it).toFixed(1));
    }
    draw();
  });

  // ---------- 7：偏差名詞 ----------
  SDK.registerWidget('deviationTerms', function (el) {
    ui.header(el, '公差帶名詞對照', '選孔或軸、字母與等級，圖上標出公稱尺寸、上下偏差與公差。');
    const svg = ui.svg(el, 760, 250), c = ui.controls(el), o = ui.outputs(el);
    const P = { hole: true, L: 'H', g: 7, D: 20 };
    ui.buttons(c, { options: [['h', '孔（大寫）'], ['s', '軸（小寫）']], value: 'h', onChange: v => { P.hole = v === 'h'; P.L = P.hole ? 'H' : 'g'; sel.innerHTML = opts(); draw(); } });
    const box = ui.el('div', { class: 'w-ctl' }, c); ui.el('label', {}, box, '<span>字母</span>');
    const sel = ui.el('select', { 'aria-label': '字母' }, box);
    const opts = () => (P.hole ? ['F', 'G', 'H', 'JS', 'K', 'M', 'N', 'P'] : ['f', 'g', 'h', 'js', 'k', 'm', 'n', 'p']).map(l => `<option${l === P.L ? ' selected' : ''}>${l}</option>`).join('');
    sel.innerHTML = opts(); sel.addEventListener('change', () => { P.L = sel.value; draw(); });
    ui.slider(c, { label: '等級 IT', min: 5, max: 9, value: 7, onInput: v => { P.g = v; draw(); } });
    const rU = ui.readout(o, '上偏差'), rL = ui.readout(o, '下偏差'), rT = ui.readout(o, '公差 IT');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const dv = SDK.fits.deviation(P.D, P.L + P.g), up = Math.max(dv.upper, dv.lower), lo = Math.min(dv.upper, dv.lower);
      const zy = 130, k = 2.2, Y = v => zy - v * k;
      ui.s('line', { x1: 40, y1: zy, x2: 720, y2: zy, stroke: ui.c('text'), 'stroke-width': 2 }, g);
      ui.s('text', { x: 44, y: zy - 6, 'font-size': 12 }, g, '零線＝公稱尺寸 Ø' + P.D);
      ui.s('rect', { x: 300, y: Y(up), width: 160, height: Math.max(2, (up - lo) * k), fill: P.hole ? ui.c('accent') : ui.c('accent3'), opacity: .4, stroke: P.hole ? ui.c('accent') : ui.c('accent3') }, g);
      [[up, (P.hole ? 'ES' : 'es') + ' 上偏差'], [lo, (P.hole ? 'EI' : 'ei') + ' 下偏差']].forEach(([v, lab]) => { ui.s('line', { x1: 460, y1: Y(v), x2: 560, y2: Y(v), stroke: ui.c('muted'), 'stroke-dasharray': '3 3' }, g); ui.s('text', { x: 566, y: Y(v) + 4, 'font-size': 12 }, g, lab + ' ' + (v > 0 ? '+' : '') + v + ' µm'); });
      ui.arrow(g, 280, Y(up), 280, Y(lo), ui.c('warn'), 2); ui.arrow(g, 280, Y(lo), 280, Y(up), ui.c('warn'), 2);
      ui.s('text', { x: 272, y: (Y(up) + Y(lo)) / 2 + 4, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('warn') }, g, 'IT' + P.g + ' = ' + (up - lo) + ' µm');
      const fd = Math.abs(up) < Math.abs(lo) ? up : lo;
      ui.s('text', { x: 300, y: 236, 'font-size': 12 }, g, '基本偏差（離零線最近）＝ ' + (fd > 0 ? '+' : '') + fd + ' µm → 字母 ' + P.L);
      rU.set((up > 0 ? '+' : '') + up + ' µm'); rL.set((lo > 0 ? '+' : '') + lo + ' µm'); rT.set(up - lo + ' µm');
    }
    draw();
  });

  // ---------- 7：通止規 ----------
  SDK.registerWidget('goNoGo', function (el) {
    ui.header(el, '塞規（通／止）怎麼判定 H7 孔', '通端（GO）要進得去、止端（NO-GO）要進不去，孔才合格。拉動實際孔徑看塞規動作。');
    const svg = ui.svg(el, 760, 230), c = ui.controls(el), o = ui.outputs(el);
    const P = { d: 20.010, run: true };
    ui.slider(c, { label: '實際孔徑', min: 19.990, max: 20.035, step: 0.001, value: 20.010, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.d = v; } });
    const rR = ui.readout(o, '判定'); const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const lo = 20.000, hi = 20.021, goIn = P.d >= lo, noIn = P.d > hi, ph = (Math.sin(t * 1.5) + 1) / 2;
      const hole = (x, label, fits) => {
        const hw = 60 + (P.d - 20) * 2000;
        ui.s('rect', { x: x - 100, y: 120, width: 200, height: 90, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
        ui.s('rect', { x: x - hw / 2, y: 120, width: hw, height: 90, fill: ui.c('panel2') }, g);
        const gw = 60 + ((label === 'GO' ? lo : hi) - 20) * 2000, depth = fits ? ph * 80 : Math.min(ph * 80, 2);
        ui.s('rect', { x: x - gw / 2, y: 30 + depth, width: gw, height: 90, rx: 4, fill: label === 'GO' ? ui.c('accent3') : ui.c('warn'), opacity: .8 }, g);
        ui.s('text', { x, y: 22, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700 }, g, label + (label === 'GO' ? ' Ø20.000' : ' Ø20.021'));
        ui.s('text', { x, y: 226, 'text-anchor': 'middle', 'font-size': 12 }, g, fits ? '進得去' : '進不去');
      };
      hole(200, 'GO', goIn); hole(520, 'NO-GO', noIn);
      const ok = goIn && !noIn;
      rR.set(ok ? '✓ 合格（Ø20 H7：20.000–20.021）' : !goIn ? '✗ 孔太小' : '✗ 孔太大');
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });

  // ---------- 8：尺寸合格但形狀不合格 ----------
  SDK.registerWidget('sizeVsForm', function (el) {
    ui.header(el, '尺寸量對了，形狀還是可能錯', '一支三角形「等徑」的軸：用卡尺從任何方向量直徑都一樣，但它根本不圓。這就是為什麼要另外標真圓度。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el), o = ui.outputs(el);
    const P = { lobe: 0.6, run: true };
    ui.slider(c, { label: '三瓣形變形量（放大）', min: 0, max: 1, step: 0.05, value: 0.6, fmt: v => v.toFixed(2), onInput: v => { P.lobe = v; } });
    ui.button(c, '⏯ 轉動', () => (P.run = !P.run));
    const rC = ui.readout(o, '卡尺讀數（兩點）'), rR = ui.readout(o, '真圓度（半徑差，示意）');
    const g = ui.s('g', {}, svg); let t = 0;
    const r = (a) => 80 + P.lobe * 14 * Math.cos(3 * a);
    function draw() {
      ui.clear(g);
      const cx = 200, cy = 130, pts = [];
      for (let k = 0; k <= 120; k++) { const a = k / 120 * 2 * Math.PI; pts.push([cx + r(a - t) * Math.cos(a), cy - r(a - t) * Math.sin(a)]); }
      ui.s('path', { d: ui.path(pts) + 'Z', fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      const w = r(-t) + r(Math.PI - t);
      ui.s('rect', { x: cx + w / 2, y: cy - 60, width: 14, height: 120, fill: ui.c('accent') }, g);
      ui.s('rect', { x: cx - w / 2 - 14, y: cy - 60, width: 14, height: 120, fill: ui.c('accent') }, g);
      ui.s('text', { x: cx, y: 250, 'text-anchor': 'middle', 'font-size': 12 }, g, '卡尺：讀數 ' + (w / 160 * 20).toFixed(3) + ' mm（不變）');
      let mn = 1e9, mx = -1e9; for (let k = 0; k < 360; k++) { const a = k * Math.PI / 180; const v = r(Math.PI / 2 - a) ; mn = Math.min(mn, v); mx = Math.max(mx, v); }
      ui.s('text', { x: 450, y: 80, 'font-size': 13 }, g, '兩點量測：恆定 → 以為很圓');
      ui.s('text', { x: 450, y: 110, 'font-size': 13 }, g, '真圓度（半徑差）：' + ((mx - mn) / 160 * 20 / 10).toFixed(3) + ' mm（示意）');
      ui.s('text', { x: 450, y: 140, 'font-size': 12, fill: ui.c('muted') }, g, '無心研磨常出現奇數瓣形');
      rC.set((w / 160 * 20).toFixed(3) + ' mm'); rR.set(((mx - mn) / 160 * 20 / 10).toFixed(3) + ' mm');
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt * 0.8; draw(); });
    draw();
  });

  // ---------- 8：公差框格與 MMC ----------
  SDK.registerWidget('fcfBuilder', function (el) {
    ui.header(el, '位置度與最大實體條件（Ⓜ）', '螺栓孔 Ø8.0–8.2，位置度 Ø0.1。勾選 Ⓜ 後，孔做得越大，允許的位置偏差越多（額外公差）。拖動孔的實際尺寸與偏移。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el), o = ui.outputs(el);
    const P = { m: true, act: 8.1, off: 0.08 };
    ui.buttons(c, { options: [['m', '有 Ⓜ'], ['r', '無 Ⓜ（RFS）']], value: 'm', onChange: v => { P.m = v === 'm'; draw(); } });
    ui.slider(c, { label: '孔實際直徑', min: 8.0, max: 8.2, step: 0.01, value: 8.1, unit: 'mm', fmt: v => v.toFixed(2), onInput: v => { P.act = v; draw(); } });
    ui.slider(c, { label: '孔中心偏移', min: 0, max: 0.15, step: 0.005, value: 0.08, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.off = v; draw(); } });
    const rA = ui.readout(o, '允許位置度'), rM = ui.readout(o, '實際位置度 (2×偏移)');
    const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const allow = P.m ? SDK.fits.mmcBonus({ tol: 0.1, mmcSize: 8.0, actual: P.act, isHole: true }) : 0.1, act = 2 * P.off;
      const x = 40, y = 30;
      ['⌖', 'Ø0.1' + (P.m ? ' Ⓜ' : ''), 'A', 'B'].forEach((s, i) => { const wd = [40, 90, 34, 34][i], xx = x + [0, 40, 130, 164][i]; ui.s('rect', { x: xx, y, width: wd, height: 32, fill: ui.c('panel'), stroke: ui.c('text') }, g); ui.s('text', { x: xx + wd / 2, y: y + 21, 'text-anchor': 'middle', 'font-size': 15 }, g, s); });
      const cx = 480, cy = 140, k = 600;
      ui.s('circle', { cx, cy, r: allow / 2 * k, fill: ui.c('accent3'), opacity: .2, stroke: ui.c('accent3') }, g);
      ui.s('circle', { cx: cx + P.off * k, cy, r: 5, fill: act <= allow + 1e-9 ? ui.c('accent3') : ui.c('warn') }, g);
      ui.s('line', { x1: cx - 10, y1: cy, x2: cx + 10, y2: cy, stroke: ui.c('text') }, g); ui.s('line', { x1: cx, y1: cy - 10, x2: cx, y2: cy + 10, stroke: ui.c('text') }, g);
      ui.s('text', { x: cx, y: 255, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, '綠圓＝允許的孔軸線區域（×600 放大）；點＝實際孔中心');
      ui.s('text', { x: 40, y: 110, 'font-size': 13 }, g, '額外公差 = 實際孔徑 − 最大實體尺寸 8.0');
      ui.s('text', { x: 40, y: 135, 'font-size': 13 }, g, '= ' + (P.act - 8).toFixed(2) + ' mm' + (P.m ? '（有效）' : '（無 Ⓜ 不可用）'));
      rA.set('Ø' + allow.toFixed(3)); rM.set('Ø' + act.toFixed(3));
      w.set(act <= allow + 1e-9 ? '合格：孔中心在允許區域內。' : '不合格：位置偏差超過允許值。' + (P.m ? '' : '若加 Ⓜ，大孔可多得額外公差。'), act <= allow + 1e-9);
    }
    draw();
  });

  // ---------- 8：兩端軸承座不同軸 ----------
  SDK.registerWidget('coaxialMisalign', function (el) {
    ui.header(el, '兩端軸承座不同軸會怎樣', '兩個座孔中心偏了 e，軸就被迫傾斜 θ = e / L。深溝珠軸承約可容許 2′–10′，超過就會卡、磨耗、發熱。');
    const svg = ui.svg(el, 760, 220), c = ui.controls(el), o = ui.outputs(el);
    const P = { e: 0.03, L: 120 };
    ui.slider(c, { label: '座孔偏心 e', min: 0, max: 0.2, step: 0.005, value: 0.03, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.e = v; draw(); } });
    ui.slider(c, { label: '軸承跨距 L', min: 30, max: 300, step: 5, value: 120, unit: 'mm', onInput: v => { P.L = v; draw(); } });
    const rT = ui.readout(o, '傾斜角'); const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const th = Math.atan(P.e / P.L) * 180 / Math.PI * 60, ex = P.e * 600;
      const x1 = 150, x2 = 610, y = 110;
      ui.s('rect', { x: 60, y: 40, width: 640, height: 140, fill: ui.c('metal'), opacity: .4, stroke: ui.c('metaldark') }, g);
      ui.s('line', { x1: x1, y1: y, x2: x2, y2: y - ex, stroke: ui.c('metal2'), 'stroke-width': 22 }, g);
      ui.s('line', { x1: 60, y1: y, x2: 700, y2: y, stroke: ui.c('accent'), 'stroke-dasharray': '6 4' }, g);
      [[x1, 0], [x2, ex]].forEach(([x, d]) => ui.s('rect', { x: x - 20, y: y - d - 30, width: 40, height: 60, rx: 6, fill: ui.c('accent2'), opacity: .5, stroke: ui.c('accent2') }, g));
      ui.s('text', { x: x2 + 30, y: y - ex - 34, 'font-size': 12, fill: ui.c('warn') }, g, 'e = ' + P.e.toFixed(3) + ' mm（放大 ×600）');
      rT.set(th.toFixed(1) + '′（角分）');
      w.set(th > 10 ? '超過深溝珠軸承一般容許傾斜（約 10′）：改一次裝夾加工兩孔，或標同軸度。' : th > 2 ? '在容許範圍內但偏大：確認軸承型錄容許值。' : '傾斜很小，良好。', th <= 10);
    }
    draw();
  });

  // ---------- 9：螺栓是彈簧 ----------
  SDK.registerWidget('boltSpring', function (el) {
    ui.header(el, '鎖緊 = 把螺栓拉長', '扳手轉動 → 螺帽沿螺紋前進 → 螺栓被拉長 δ、被夾件被壓縮。伸長量 δ = F·L / (E·A)，只有幾微米到幾十微米。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el), o = ui.outputs(el);
    const P = { ang: 30, L: 30 };
    ui.slider(c, { label: '貼合後再轉角度', min: 0, max: 90, value: 30, unit: '°', onInput: v => { P.ang = v; draw(); } });
    ui.slider(c, { label: '夾持長度 L', min: 10, max: 80, value: 30, unit: 'mm', onInput: v => { P.L = v; draw(); } });
    const rD = ui.readout(o, '螺帽前進量'), rF = ui.readout(o, '預緊力（M8, C=0.25）');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const p = 1.25, adv = p * P.ang / 360, As = SDK.bolt.stressArea(8, p), kb = 205000 * As / P.L, kc = kb * 3;
      const F = adv / (1 / kb + 1 / kc), db = F / kb;
      const cx = 200, top = 20, ex = Math.min(30, db * 300), Lpx = 90 + P.L;
      ui.s('rect', { x: cx - 70, y: top + 30, width: 140, height: Lpx, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: cx - 14, y: top + 10, width: 28, height: Lpx + 50 + ex, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: cx - 30, y: top + 10, width: 60, height: 20, fill: ui.c('metaldark') }, g);
      const ny = top + 30 + Lpx; ui.s('rect', { x: cx - 30, y: ny, width: 60, height: 22, fill: ui.c('metaldark') }, g);
      for (let k = 0; k < 6; k++) { const a = P.ang * Math.PI / 180 + k * Math.PI / 3; ui.s('line', { x1: 380, y1: 130, x2: 380 + 50 * Math.cos(a), y2: 130 + 50 * Math.sin(a), stroke: ui.c('metaldark'), 'stroke-width': 3 }, g); }
      ui.s('circle', { cx: 380, cy: 130, r: 52, fill: 'none', stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      ui.s('text', { x: 380, y: 205, 'text-anchor': 'middle', 'font-size': 12 }, g, '螺帽轉 ' + P.ang + '°（俯視）');
      ui.arrow(g, cx + 40, top + Lpx + 60, cx + 40, top + Lpx + 60 + Math.max(8, ex), ui.c('warn'), 2.5);
      ui.s('text', { x: cx + 50, y: top + Lpx + 76, 'font-size': 12, fill: ui.c('warn') }, g, 'δ = ' + (db * 1000).toFixed(1) + ' µm（放大顯示）');
      ui.s('text', { x: 500, y: 80, 'font-size': 13 }, g, '扭矩 → 角度 → 伸長 → 夾緊力');
      ui.s('text', { x: 500, y: 110, 'font-size': 12, fill: ui.c('muted') }, g, '「扭矩＋角度法」比只看扭矩更準');
      rD.set((adv * 1000).toFixed(0) + ' µm'); rF.set((F / 1000).toFixed(1) + ' kN');
      const Fp8 = SDK.bolt.proofLoad(8, p, '8.8');
      w.set(F > Fp8 ? '理論夾緊力已超過 8.8 級保證負荷 ' + (Fp8 / 1000).toFixed(1) + ' kN：實際上螺栓會降伏。剛性很高的接合只要轉很小角度。' : '夾緊力在保證負荷以內（' + (Fp8 / 1000).toFixed(1) + ' kN）。實際接合面有壓陷與彈性，所需角度比理論大。', F <= Fp8);
    }
    draw();
  });

  // ---------- 9：FS 螺栓檢查器 ----------
  SDK.registerWidget('fsFastenerCheck', function (el) {
    ui.header(el, 'FS 關鍵螺栓自我檢查', '選一顆轉向系統螺栓的規格，逐條對照 FS Rules 2027 T 10。');
    const c = ui.controls(el); const list = ui.el('ul', {}, el);
    const P = { mat: 'steel', size: 6, grade: '8.8', type: 'iso4762', lock: 'nyloc', thr: 2, temp: 'low' };
    ui.select(c, { label: '材料', options: [['steel', '鋼'], ['ti', '鈦'], ['al', '鋁']], value: 'steel', onChange: v => { P.mat = v; draw(); } });
    ui.select(c, { label: '尺寸', options: [[3, 'M3'], [4, 'M4'], [5, 'M5'], [6, 'M6'], [8, 'M8']], value: 6, onChange: v => { P.size = +v; draw(); } });
    ui.select(c, { label: '強度等級', options: [['4.8', '4.8'], ['8.8', '8.8'], ['10.9', '10.9'], ['12.9', '12.9']], value: '8.8', onChange: v => { P.grade = v; draw(); } });
    ui.select(c, { label: '頭型', options: [['iso4762', '內六角 ISO 4762'], ['iso4017', '六角 ISO 4017'], ['iso10642', '沉頭 ISO 10642'], ['iso7380', '圓頭 ISO 7380']], value: 'iso4762', onChange: v => { P.type = v; draw(); } });
    ui.select(c, { label: '防鬆', options: [['nyloc', '尼龍自鎖螺帽'], ['metal', '全金屬自鎖螺帽'], ['wire', '保險絲'], ['loctite', '螺絲膠'], ['spring', '彈簧墊圈'], ['none', '無']], value: 'nyloc', onChange: v => { P.lock = v; draw(); } });
    ui.select(c, { label: '位置溫度', options: [['low', '≤ 80 °C'], ['high', '> 80 °C（排氣／煞車附近）']], value: 'low', onChange: v => { P.temp = v; draw(); } });
    ui.slider(c, { label: '螺帽外露牙數', min: 0, max: 5, step: 0.5, value: 2, onInput: v => { P.thr = v; draw(); } });
    function draw() {
      const okLock = ['nyloc', 'metal', 'wire'].includes(P.lock) && !(P.lock === 'nyloc' && P.temp === 'high');
      const rows = [
        [P.mat === 'steel', 'T 10.1.2 材料為鋼'],
        [P.size >= 4, 'T 10.1.2 至少 M4'],
        [['8.8', '10.9', '12.9'].includes(P.grade), 'T 10.1.2 至少 8.8 級'],
        [['iso4762', 'iso4017'].includes(P.type), 'T 10.1.3 六角或內六角螺栓'],
        [okLock, 'T 10.2.1–2 正鎖緊' + (P.lock === 'nyloc' && P.temp === 'high' ? '（尼龍螺帽不可用於 >80 °C）' : P.lock === 'loctite' ? '（螺絲膠不算）' : P.lock === 'spring' ? '（彈簧墊圈不算）' : '')],
        [P.thr >= 2 || P.lock === 'wire', 'T 10.2.4 鎖緊螺帽外至少 2 牙'],
      ];
      const pass = rows.every(r => r[0]);
      list.innerHTML = rows.map(([ok, s]) => `<li>${ok ? '✅' : '❌'} ${s}</li>`).join('') + `<li><b>${pass ? '全部符合' : '有項目不符合，技術檢查會被要求更換'}</b></li>`;
    }
    draw();
  });

  // ---------- 9：振動鬆脫 ----------
  const LOCKS = [['none', '無防鬆', 0.9, 'warn'], ['spring', '彈簧墊圈', 0.75, 'accent2'], ['nyloc', '尼龍自鎖螺帽', 0.15, 'accent'], ['wire', '保險絲（防脫落）', 0.4, 'accent3'], ['loctite', '螺絲膠（中強度）', 0.08, 'muted']];
  SDK.registerWidget('vibrationLoosen', function (el) {
    ui.header(el, '橫向振動下的預緊力衰減（Junker 試驗示意）', '接合面橫向滑動時，螺紋會一點一點回轉。曲線為趨勢示意：保險絲不防預緊力流失，但能防止螺帽完全脫落。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el);
    const P = { amp: 1, run: true };
    ui.slider(c, { label: '橫向振幅（相對）', min: 0.2, max: 2, step: 0.1, value: 1, fmt: v => v.toFixed(1), onInput: v => { P.amp = v; } });
    ui.button(c, '⏯ 重播', () => { t = 0; });
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const ox = 60, oy = 220, W = 520, H = 180;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g); ui.s('line', { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: ui.c('line') }, g);
      ui.s('text', { x: ox + W, y: oy + 16, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, '振動次數 →');
      ui.s('text', { x: ox + 4, y: oy - H - 6, 'font-size': 11, fill: ui.c('muted') }, g, '剩餘預緊力 %');
      const N = Math.min(1, t / 6);
      LOCKS.forEach(([k, n, rate, col], i) => {
        const f = x => { const r = rate * P.amp; const v = Math.exp(-r * 5 * x); return k === 'wire' ? Math.max(0.25, v) : v; };
        const pts = Array.from({ length: Math.round(N * 100) + 1 }, (_, j) => { const x = j / 100; return [ox + x * W, oy - f(x) * H]; });
        ui.s('path', { d: ui.path(pts), fill: 'none', stroke: ui.c(col), 'stroke-width': 2.5 }, g);
        const last = pts[pts.length - 1]; ui.s('text', { x: 600, y: 50 + i * 26, 'font-size': 12, fill: ui.c(col) }, g, '■ ' + n + ' ' + Math.round(f(N) * 100) + '%');
        if (pts.length > 1) ui.s('circle', { cx: last[0], cy: last[1], r: 3.5, fill: ui.c(col) }, g);
      });
      ui.s('text', { x: 600, y: 200, 'font-size': 11, fill: ui.c('muted') }, g, 'FS：螺絲膠、彈簧墊圈');
      ui.s('text', { x: 600, y: 216, 'font-size': 11, fill: ui.c('muted') }, g, '不算正鎖緊（T 10.2.2）');
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });
})();
