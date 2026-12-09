// 第 8 章：幾何公差區、跳動量測、表面粗糙度
(function () {
  const { ui } = SDK;

  // 以 SVG 線條畫 GD&T 符號（避免字型缺字）
  function sym(g, kind, x, y, s, col) {
    const L = (x1, y1, x2, y2) => ui.s('line', { x1: x + x1 * s, y1: y + y1 * s, x2: x + x2 * s, y2: y + y2 * s, stroke: col, 'stroke-width': 2 }, g);
    const C = (r, cx = 0, cy = 0) => ui.s('circle', { cx: x + cx * s, cy: y + cy * s, r: r * s, fill: 'none', stroke: col, 'stroke-width': 2 }, g);
    const A = (x1, y1, x2, y2) => ui.arrow(g, x + x1 * s, y + y1 * s, x + x2 * s, y + y2 * s, col, 1.6);
    switch (kind) {
      case 'straight': L(-.6, 0, .6, 0); break;
      case 'flat': ui.s('path', { d: `M${x - .5 * s},${y + .35 * s} L${x - .2 * s},${y - .35 * s} L${x + .6 * s},${y - .35 * s} L${x + .3 * s},${y + .35 * s}Z`, fill: 'none', stroke: col, 'stroke-width': 2 }, g); break;
      case 'round': C(.45); break;
      case 'cyl': C(.35); L(-.55, .5, -.1, -.6); L(.1, .6, .55, -.5); break;
      case 'perp': L(0, .5, 0, -.5); L(-.5, .5, .5, .5); break;
      case 'para': L(-.45, .5, -.05, -.5); L(.05, .5, .45, -.5); break;
      case 'pos': C(.33); L(-.55, 0, .55, 0); L(0, -.55, 0, .55); break;
      case 'coax': C(.2); C(.45); break;
      case 'crun': A(-.3, .5, .3, -.5); break;
      case 'trun': A(-.45, .5, .05, -.5); A(-.05, .5, .45, -.5); L(-.6, .5, .3, .5); break;
    }
  }
  function fcf(g, kind, tol, datum, x, y) {
    const h = 30, w1 = 34, w2 = 74, w3 = datum ? 30 : 0;
    ui.s('rect', { x, y, width: w1 + w2 + w3, height: h, fill: ui.c('panel'), stroke: ui.c('text'), 'stroke-width': 1.5 }, g);
    ui.s('line', { x1: x + w1, y1: y, x2: x + w1, y2: y + h, stroke: ui.c('text'), 'stroke-width': 1.5 }, g);
    if (datum) ui.s('line', { x1: x + w1 + w2, y1: y, x2: x + w1 + w2, y2: y + h, stroke: ui.c('text'), 'stroke-width': 1.5 }, g);
    sym(g, kind, x + w1 / 2, y + h / 2, 22, ui.c('text'));
    ui.s('text', { x: x + w1 + w2 / 2, y: y + 20, 'text-anchor': 'middle', 'font-size': 14, 'font-family': 'monospace' }, g, tol);
    if (datum) ui.s('text', { x: x + w1 + w2 + w3 / 2, y: y + 20, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }, g, datum);
  }
  SDK.gdtSymbol = sym;

  const KINDS = {
    straight: { n: '真直度 Straightness', cat: '形狀', datum: '', tol: '0.02', desc: '軸線（或表面上的線）必須落在兩條相距 t 的平行線之間。不需要基準。' },
    flat: { n: '平面度 Flatness', cat: '形狀', datum: '', tol: '0.02', desc: '整個表面必須落在兩個相距 t 的平行平面之間。軸承座端面、安裝面常用。' },
    round: { n: '真圓度 Roundness', cat: '形狀', datum: '', tol: '0.005', desc: '每一個橫截面上，輪廓都必須落在兩個同心圓之間（半徑差 t）。軸承座孔、軸頸常用。' },
    cyl: { n: '圓柱度 Cylindricity', cat: '形狀', datum: '', tol: '0.008', desc: '整個圓柱面必須落在兩個同軸圓柱之間。等於真圓度＋真直度＋錐度一起管。' },
    perp: { n: '垂直度 Perpendicularity', cat: '方向', datum: 'A', tol: '0.02', desc: '表面或軸線相對於基準 A 必須垂直，落在與 A 垂直、相距 t 的兩平面（或 Ø t 的圓柱）內。軸承靠肩、安裝面常用。' },
    para: { n: '平行度 Parallelism', cat: '方向', datum: 'A', tol: '0.02', desc: '相對於基準 A 平行，落在兩個與 A 平行、相距 t 的平面之間。' },
    pos: { n: '位置度 Position', cat: '位置', datum: 'A B', tol: 'Ø0.05', desc: '孔的軸線必須落在以理論正確位置為中心、直徑 t 的圓柱內。螺栓孔、定位銷孔常用，比 ±x ±y 的方形公差區多 57% 面積。' },
    coax: { n: '同軸度 Coaxiality', cat: '位置', datum: 'A', tol: 'Ø0.02', desc: '軸線必須落在以基準軸線為中心、直徑 t 的圓柱內。兩個軸承座孔常用（實務上常改用跳動，因為好量）。' },
    crun: { n: '圓跳動 Circular runout', cat: '跳動', datum: 'A', tol: '0.02', desc: '繞基準軸旋轉一圈時，量表在單一截面的讀數變化（FIM）≤ t。綜合了真圓度與偏心。' },
    trun: { n: '全跳動 Total runout', cat: '跳動', datum: 'A', tol: '0.03', desc: '旋轉並沿軸向移動量表，整個表面的讀數變化 ≤ t。綜合了圓柱度、偏心與錐度。' },
  };

  SDK.registerWidget('gdtZones', function (el) {
    ui.header(el, '幾何公差：公差區長什麼樣', '選一個幾何特性，左邊看「誇張放大」的實際零件與公差區，右邊是圖面上的特徵控制框。拉動實際誤差，看合格與否。');
    const btns = ui.el('div', {}, el);
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), warn = ui.warn(el);
    const note = ui.el('div', { class: 'w-read', style: 'margin-top:.4rem;font-size:.9rem' }, el);
    let kind = 'round', err = 0.6;
    ui.buttons(btns, { options: Object.keys(KINDS).map(k => [k, KINDS[k].n.split(' ')[0]]), value: 'round', onChange: v => { kind = v; draw(); } });
    ui.slider(c, { label: '實際誤差 / 公差 t', min: 0, max: 1.6, step: 0.05, value: 0.6, fmt: v => (v * 100).toFixed(0) + '%', onInput: v => { err = v; draw(); } });
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const K = KINDS[kind], ok = err <= 1;
      const zc = ui.c('accent3'), pc = ok ? ui.c('accent') : ui.c('warn');
      const cx = 220, cy = 150, T = 28; // 公差區寬度（畫面）
      if (kind === 'round' || kind === 'cyl' || kind === 'crun') {
        const R = 90;
        ui.s('circle', { cx, cy, r: R + T / 2, fill: 'none', stroke: zc, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g);
        ui.s('circle', { cx, cy, r: R - T / 2, fill: 'none', stroke: zc, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g);
        const pts = []; for (let k = 0; k <= 120; k++) { const a = k / 120 * 2 * Math.PI; const r = R + err * T / 2 * (0.7 * Math.cos(2 * a) + 0.3 * Math.sin(3 * a)); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        ui.s('path', { d: ui.path(pts) + 'Z', fill: ui.c('metal2'), 'fill-opacity': .4, stroke: pc, 'stroke-width': 2.5 }, g);
        ui.s('text', { x: cx, y: 18, 'text-anchor': 'middle', 'font-size': 12, fill: zc }, g, kind === 'crun' ? '旋轉一圈的讀數範圍' : '兩同心圓（半徑差 t）');
      } else if (kind === 'straight' || kind === 'flat' || kind === 'para' || kind === 'perp') {
        if (kind === 'perp') {
          ui.s('rect', { x: 60, y: 240, width: 320, height: 30, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
          ui.s('text', { x: 64, y: 290, 'font-size': 13, 'font-weight': 700 }, g, '基準 A');
          ui.s('line', { x1: cx - T / 2, y1: 40, x2: cx - T / 2, y2: 240, stroke: zc, 'stroke-dasharray': '6 4' }, g);
          ui.s('line', { x1: cx + T / 2, y1: 40, x2: cx + T / 2, y2: 240, stroke: zc, 'stroke-dasharray': '6 4' }, g);
          const tilt = err * T * 0.9;
          ui.s('path', { d: `M${cx - 30},240 L${cx - 30 + tilt - T * 0.45 * err},50 L${cx + 10 + tilt - T * 0.45 * err},50 L${cx + 10},240Z`, fill: ui.c('metal2'), 'fill-opacity': .5, stroke: pc, 'stroke-width': 2.5 }, g);
          ui.s('line', { x1: cx + 10, y1: 240, x2: cx + 10 + tilt - T * 0.45 * err, y2: 50, stroke: pc, 'stroke-width': 4 }, g);
        } else {
          const base = kind === 'para';
          if (base) { ui.s('rect', { x: 60, y: 230, width: 320, height: 30, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g); ui.s('text', { x: 64, y: 285, 'font-size': 13, 'font-weight': 700 }, g, '基準 A'); }
          const y0 = base ? 120 : 150;
          ui.s('line', { x1: 60, y1: y0 - T / 2, x2: 380, y2: y0 - T / 2, stroke: zc, 'stroke-dasharray': '6 4' }, g);
          ui.s('line', { x1: 60, y1: y0 + T / 2, x2: 380, y2: y0 + T / 2, stroke: zc, 'stroke-dasharray': '6 4' }, g);
          const pts = []; for (let k = 0; k <= 80; k++) { const u = k / 80; pts.push([60 + u * 320, y0 + err * T / 2 * (kind === 'para' ? (u * 2 - 1) : Math.sin(u * Math.PI * 2.3))]); }
          ui.s('path', { d: ui.path(pts), fill: 'none', stroke: pc, 'stroke-width': 3 }, g);
          ui.s('text', { x: 60, y: y0 - T / 2 - 8, 'font-size': 12, fill: zc }, g, '兩平行線/平面（相距 t）');
        }
      } else if (kind === 'pos') {
        ui.s('rect', { x: 60, y: 40, width: 320, height: 220, fill: ui.c('metal2'), 'fill-opacity': .3, stroke: ui.c('metaldark') }, g);
        ui.s('text', { x: 64, y: 280, 'font-size': 12 }, g, '基準 A（底面）、B（左側）');
        const tx = 220, ty = 150;
        ui.s('line', { x1: 60, y1: ty, x2: tx, y2: ty, stroke: ui.c('muted'), 'stroke-dasharray': '3 3' }, g);
        ui.s('text', { x: 120, y: ty - 6, 'font-size': 12 }, g, '理論正確尺寸（框起來）');
        ui.s('circle', { cx: tx, cy: ty, r: T * 1.2, fill: zc, opacity: .2, stroke: zc }, g);
        const ax = tx + err * T * 1.2 * 0.8, ay = ty - err * T * 1.2 * 0.6;
        ui.s('circle', { cx: ax, cy: ay, r: 50, fill: 'none', stroke: pc, 'stroke-width': 2.5 }, g);
        ui.s('circle', { cx: ax, cy: ay, r: 4, fill: pc }, g);
        ui.s('text', { x: tx + 60, y: ty + 70, 'font-size': 12, fill: zc }, g, '圓形公差區 Ø t');
      } else if (kind === 'coax' || kind === 'trun') {
        const y0 = 150;
        ui.s('line', { x1: 40, y1: y0, x2: 400, y2: y0, stroke: ui.c('muted'), 'stroke-dasharray': '10 4 2 4' }, g);
        ui.s('rect', { x: 50, y: y0 - 40, width: 120, height: 80, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        ui.s('text', { x: 60, y: y0 + 60, 'font-size': 12, 'font-weight': 700 }, g, '基準 A');
        ui.s('rect', { x: 200, y: y0 - T / 2 - 50, width: 190, height: 100 + T, fill: 'none', stroke: zc, 'stroke-dasharray': '6 4' }, g);
        const off = err * T / 2, tilt = kind === 'trun' ? err * 8 : 0;
        ui.s('path', { d: `M200,${y0 - 50 - off} L390,${y0 - 50 - off - tilt} L390,${y0 + 50 - off + tilt} L200,${y0 + 50 - off}Z`, fill: ui.c('metal2'), 'fill-opacity': .5, stroke: pc, 'stroke-width': 2.5 }, g);
        ui.s('line', { x1: 200, y1: y0 - off, x2: 390, y2: y0 - off, stroke: pc, 'stroke-dasharray': '4 3' }, g);
        ui.s('text', { x: 210, y: y0 - 70 - T / 2, 'font-size': 12, fill: zc }, g, kind === 'coax' ? '軸線須在 Ø t 圓柱內' : '整面讀數變化 ≤ t');
      }
      fcf(g, kind, K.tol, K.datum, 470, 60);
      ui.s('text', { x: 470, y: 46, 'font-size': 12, fill: ui.c('muted') }, g, '特徵控制框 feature control frame');
      ui.s('text', { x: 470, y: 125, 'font-size': 12 }, g, '① 幾何特性符號');
      ui.s('text', { x: 470, y: 145, 'font-size': 12 }, g, '② 公差值 t（mm，Ø 表示圓柱區）');
      if (K.datum) ui.s('text', { x: 470, y: 165, 'font-size': 12 }, g, '③ 基準（依序：第一、第二…）');
      ui.s('text', { x: 470, y: 200, 'font-size': 13, 'font-weight': 700 }, g, '類別：' + K.cat + (K.datum ? '（需要基準）' : '（不需基準）'));
      note.innerHTML = '<b>' + K.n + '</b>：' + K.desc;
      warn.set(ok ? '✓ 實際誤差在公差區內：合格。' : '✗ 超出公差區：不合格。', ok);
    }
    draw();
  });

  SDK.registerWidget('runoutDial', function (el) {
    ui.header(el, '用量表量跳動：偏心 vs 不圓', '軸夾在基準上旋轉，量表讀數的最大最小差（FIM）就是圓跳動。偏心 e 造成的讀數變化是 2e；不圓（橢圓）在一圈中出現兩次高點。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { e: 0.01, ov: 0.005, run: true };
    ui.slider(c, { label: '偏心 e', min: 0, max: 0.03, step: 0.001, value: 0.01, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.e = v; } });
    ui.slider(c, { label: '橢圓度（半徑差）', min: 0, max: 0.02, step: 0.001, value: 0.005, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.ov = v; } });
    ui.button(c, '⏯ 轉動/停止', () => (P.run = !P.run));
    const rF = ui.readout(o, '量表讀數變化 FIM'), rN = ui.readout(o, '目前讀數');
    const g = ui.s('g', {}, svg);
    let th = 0, hist = [];
    const K = 2500; // 放大倍率（畫面）
    function rAt(a) { return P.e * Math.cos(a) + P.ov * Math.cos(2 * a); }
    function draw() {
      ui.clear(g);
      const cx = 170, cy = 150, R = 80;
      const pts = []; for (let k = 0; k <= 90; k++) { const a = k / 90 * 2 * Math.PI; const rr = R + (P.e * Math.cos(a - th) + P.ov * Math.cos(2 * (a - th))) * K; pts.push([cx + rr * Math.cos(a), cy - rr * Math.sin(a)]); }
      ui.s('path', { d: ui.path(pts) + 'Z', fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      ui.s('circle', { cx, cy, r: 4, fill: ui.c('warn') }, g);
      ui.s('text', { x: cx - 30, y: cy + 22, 'font-size': 11, fill: ui.c('warn') }, g, '基準軸線');
      const reading = rAt(-th);
      const tipX = cx + R + reading * K;
      ui.s('rect', { x: tipX, y: cy - 4, width: 70, height: 8, fill: ui.c('metaldark') }, g);
      ui.s('circle', { cx: tipX + 110, cy, r: 40, fill: ui.c('panel'), stroke: ui.c('text'), 'stroke-width': 2 }, g);
      const na = -Math.PI / 2 + reading * 60 / 0.01 * Math.PI / 180;
      ui.s('line', { x1: tipX + 110, y1: cy, x2: tipX + 110 + 34 * Math.cos(na), y2: cy + 34 * Math.sin(na), stroke: ui.c('warn'), 'stroke-width': 2.5 }, g);
      ui.s('text', { x: tipX + 110, y: cy + 58, 'text-anchor': 'middle', 'font-size': 11 }, g, '量表（0.01 mm/格）');
      ui.s('text', { x: 20, y: 285, 'font-size': 11, fill: ui.c('muted') }, g, '形狀誤差放大約 2500 倍顯示');
      // 讀數圖
      hist.push(reading); if (hist.length > 180) hist.shift();
      const ox = 470, oy = 150, W = 270;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      ui.s('path', { d: ui.path(hist.map((v, i) => [ox + i / 180 * W, oy - v * 3000])), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2 }, g);
      ui.s('text', { x: ox, y: 40, 'font-size': 12, fill: ui.c('muted') }, g, '讀數 vs 時間');
      let mx = -1, mn = 1; for (let k = 0; k < 360; k++) { const v = rAt(k * Math.PI / 180); mx = Math.max(mx, v); mn = Math.min(mn, v); }
      rF.set((mx - mn).toFixed(3) + ' mm'); rN.set((reading >= 0 ? '+' : '') + reading.toFixed(4) + ' mm');
    }
    ui.loop(el, (t, dt) => { if (P.run) th += dt * 1.2; draw(); });
    draw();
  });

  const PROCS = [['砂模鑄造', 12.5, 25], ['鋸切', 6.3, 25], ['粗車/粗銑', 3.2, 12.5], ['精車/精銑', 0.8, 3.2], ['鉸孔', 0.8, 1.6], ['研磨', 0.1, 0.8], ['搪磨/研光', 0.05, 0.4], ['線切割（精修）', 0.4, 1.6], ['FDM 3D 列印', 6.3, 25]];
  SDK.registerWidget('roughnessProfile', function (el) {
    ui.header(el, '表面粗糙度 Ra 與 Rz', '把表面放大幾千倍看是一條起伏的線。Ra = 輪廓偏離平均線的平均絕對值；Rz = 取樣長度內最高峰到最低谷（常取 5 段平均）。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { amp: 1.6, feed: 8, seed: 1 };
    ui.slider(c, { label: '刀痕高度（振幅）', min: 0.1, max: 6, step: 0.1, value: 1.6, unit: 'µm', fmt: v => v.toFixed(1), onInput: v => { P.amp = v; draw(); } });
    ui.slider(c, { label: '進給刀痕數', min: 2, max: 20, value: 8, onInput: v => { P.feed = v; draw(); } });
    const rRa = ui.readout(o, 'Ra（算術平均）'), rRz = ui.readout(o, 'Rz（峰谷）');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const N = 400, ys = [];
      for (let i = 0; i < N; i++) { const u = i / N; const ph = (u * P.feed) % 1; const tool = P.amp * (2 * (ph - 0.5) ** 2 * 4 - 1); const noise = P.amp * 0.15 * Math.sin(u * 97 + P.seed) * Math.sin(u * 31); ys.push(tool + noise); }
      const mean = ys.reduce((a, b) => a + b, 0) / N;
      const dev = ys.map(y => y - mean);
      const Ra = dev.reduce((a, b) => a + Math.abs(b), 0) / N, Rz = Math.max(...dev) - Math.min(...dev);
      const ox = 20, oy = 110, W = 420, sc = 60 / 6;
      const pts = dev.map((v, i) => [ox + i / N * W, oy - v * sc]);
      ui.s('path', { d: ui.path([[ox, oy + 80], ...pts, [ox + W, oy + 80]]) + 'Z', fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 1.5 }, g);
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('accent'), 'stroke-width': 1.5 }, g);
      ui.s('text', { x: ox + W - 40, y: oy + 18, 'font-size': 12, fill: ui.c('accent') }, g, '平均線');
      ui.s('rect', { x: ox, y: oy - Ra * sc, width: W, height: 2 * Ra * sc, fill: ui.c('accent2'), opacity: .2 }, g);
      ui.s('text', { x: ox + 4, y: oy - Ra * sc - 4, 'font-size': 11, fill: ui.c('accent2') }, g, '±Ra 帶');
      // 加工法表
      const tx = 500, X = v => tx + 98 + (Math.log10(v) + 1.5) / 3 * 150;
      ui.s('text', { x: tx, y: 20, 'font-size': 12, 'font-weight': 700 }, g, '常見加工法 Ra 範圍（µm，對數）');
      [0.05, 0.4, 3.2, 25].forEach(v => ui.s('text', { x: X(v), y: 290, 'text-anchor': 'middle', 'font-size': 10, fill: ui.c('muted') }, g, v));
      PROCS.forEach(([n, a, b], i) => {
        const y = 34 + i * 26;
        ui.s('text', { x: tx, y: y + 9, 'font-size': 11 }, g, n);
        ui.s('rect', { x: X(a), y: y + 2, width: X(b) - X(a), height: 8, rx: 4, fill: ui.c('accent3') }, g);
      });
      ui.s('line', { x1: X(Ra), y1: 30, x2: X(Ra), y2: 280, stroke: ui.c('warn'), 'stroke-width': 2 }, g);
      rRa.set(Ra.toFixed(2) + ' µm'); rRz.set(Rz.toFixed(2) + ' µm（約 ' + (Rz / Ra).toFixed(1) + '×Ra）');
    }
    draw();
  });
})();
