// 補充互動圖：第 2–5 章
(function () {
  const ui = SDK.ui;
  const R = d => d * Math.PI / 180;

  // ---------- 2：等速比 ----------
  SDK.registerWidget('speedRatio', function (el) {
    ui.header(el, '為什麼齒形要用漸開線：等速比', '主動輪等速轉動。漸開線齒形的從動輪轉速是一條直線；齒形不共軛（示意）時，每過一個齒轉速就忽快忽慢，轉向會抖、齒會敲。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el);
    const P = { prof: 'inv', z1: 12, z2: 24, run: true };
    ui.buttons(c, { options: [['inv', '漸開線（共軛）'], ['bad', '非共軛齒形（示意）']], value: 'inv', onChange: v => { P.prof = v; hist.length = 0; } });
    ui.slider(c, { label: '主動齒數 z₁', min: 8, max: 30, value: 12, onInput: v => { P.z1 = v; hist.length = 0; } });
    ui.button(c, '⏯ 動畫', () => (P.run = !P.run));
    const g = ui.s('g', {}, svg); let th = 0; const hist = [];
    function draw() {
      ui.clear(g);
      const i = P.z2 / P.z1, r1 = 60, r2 = r1 * i > 110 ? 110 : r1 * i, cx1 = 90, cx2 = cx1 + r1 + r2, cy = 130;
      const ripple = P.prof === 'bad' ? 0.12 * Math.sin(P.z1 * th) : 0;
      const w2 = (1 / i) * (1 + ripple);
      [[cx1, r1, th, P.z1], [cx2, r2, -th / i, P.z2]].forEach(([x, r, a, z]) => {
        ui.s('circle', { cx: x, cy, r, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        for (let k = 0; k < z; k++) { const b = a + k * 2 * Math.PI / z; ui.s('line', { x1: x + (r - 8) * Math.cos(b), y1: cy + (r - 8) * Math.sin(b), x2: x + (r + 6) * Math.cos(b), y2: cy + (r + 6) * Math.sin(b), stroke: ui.c('metaldark'), 'stroke-width': 4 }, g); }
        ui.s('line', { x1: x, y1: cy, x2: x + r * Math.cos(a), y2: cy + r * Math.sin(a), stroke: ui.c('warn'), 'stroke-width': 2 }, g);
      });
      hist.push(w2 * i); if (hist.length > 200) hist.shift();
      const ox = 470, oy = 130, W = 270;
      ui.s('rect', { x: ox, y: 40, width: W, height: 180, fill: 'none', stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('accent'), 'stroke-dasharray': '4 4' }, g);
      ui.s('path', { d: ui.path(hist.map((v, k) => [ox + k / 200 * W, oy - (v - 1) * 500])), fill: 'none', stroke: ui.c('warn'), 'stroke-width': 2 }, g);
      ui.s('text', { x: ox, y: 30, 'font-size': 12 }, g, '從動輪轉速 / 理論值（虛線＝1.00）');
      ui.s('text', { x: ox, y: 240, 'font-size': 11, fill: ui.c('muted') }, g, P.prof === 'inv' ? '直線：每一瞬間速比都等於 z₂/z₁' : '每過一齒出現一次波動 → 振動、噪音、手感顆粒');
    }
    ui.loop(el, (t, dt) => { if (P.run) th += dt * 1.5; draw(); });
    draw();
  });

  // ---------- 2：名詞圖解 ----------
  const TERMS = [
    ['pitch', '節圓 d', '兩齒輪純滾動的假想圓，d = m·z'],
    ['base', '基圓 d_b', '漸開線的起點，d_b = d·cos α'],
    ['tip', '齒頂圓 d_a', 'd_a = d + 2m（無轉位）'],
    ['root', '齒根圓 d_f', 'd_f = d − 2.5m'],
    ['add', '齒冠高 h_a', '節圓到齒頂 = 1.0 m'],
    ['ded', '齒根高 h_f', '節圓到齒根 = 1.25 m（多 0.25m 是頂隙）'],
    ['cp', '周節 p', '節圓上相鄰兩齒對應點的弧長 = π m'],
    ['thick', '齒厚 s', '節圓上一個齒的弧長 = π m / 2'],
    ['alpha', '壓力角 α', '作用線與節圓切線的夾角，標準 20°'],
  ];
  SDK.registerWidget('gearTerms', function (el) {
    ui.header(el, '齒輪名詞圖解', '點選名詞，圖上對應的部位會亮起來。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el);
    const desc = ui.el('p', { class: 'small' }, el);
    const P = { k: 'pitch', m: 6 };
    ui.buttons(c, { options: TERMS.map(t => [t[0], t[1]]), value: 'pitch', onChange: v => { P.k = v; draw(); } });
    const g = ui.s('g', {}, svg);
    const go = SDK.gearOutline({ m: P.m, z: 18, steps: 8 });
    function draw() {
      ui.clear(g);
      const sc = 4.2, cx = 300, cy = 300 + go.r * sc - 190;
      ui.s('path', { d: SDK.ptsToPath(go.pts.map(([x, y]) => [x * Math.cos(R(90 - 10)) - y * Math.sin(R(90 - 10)), x * Math.sin(R(90 - 10)) + y * Math.cos(R(90 - 10))]), sc, cx, cy), fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 1.5 }, g);
      const hl = k => P.k === k ? { stroke: ui.c('warn'), 'stroke-width': 3.5 } : { stroke: ui.c('line'), 'stroke-width': 1, 'stroke-dasharray': '4 4' };
      [['pitch', go.r], ['base', go.rb], ['tip', go.ra], ['root', go.rf]].forEach(([k, r]) => ui.s('circle', Object.assign({ cx, cy, r: r * sc, fill: 'none' }, hl(k)), g));
      const yP = cy - go.r * sc, yA = cy - go.ra * sc, yF = cy - go.rf * sc;
      if (P.k === 'add' || P.k === 'ded') { const [y1, y2] = P.k === 'add' ? [yA, yP] : [yP, yF]; [y1, y2].forEach(y => ui.s('line', { x1: cx, y1: y, x2: 580, y2: y, stroke: ui.c('warn'), 'stroke-dasharray': '3 3' }, g)); ui.arrow(g, 570, y1, 570, y2, ui.c('warn'), 2.5); ui.arrow(g, 570, y2, 570, y1, ui.c('warn'), 2.5); }
      if (P.k === 'cp' || P.k === 'thick') {
        const pa = 2 * Math.PI / 18, a0 = R(90 - 10) + (P.k === 'thick' ? -pa / 4 : 0), a1 = a0 + (P.k === 'thick' ? pa / 2 : pa), r = go.r * sc;
        ui.s('path', { d: `M${cx + r * Math.cos(a0)},${cy - r * Math.sin(a0)} A${r},${r} 0 0 0 ${cx + r * Math.cos(a1)},${cy - r * Math.sin(a1)}`, fill: 'none', stroke: ui.c('warn'), 'stroke-width': 4 }, g);
      }
      if (P.k === 'alpha') {
        const x0 = cx + go.r * sc * Math.cos(R(90)), y0 = yP;
        ui.s('line', { x1: x0 - 160, y1: y0, x2: x0 + 160, y2: y0, stroke: ui.c('muted') }, g);
        ui.s('line', { x1: x0 - 160 * Math.cos(R(20)), y1: y0 - 160 * Math.sin(R(20)), x2: x0 + 160 * Math.cos(R(20)), y2: y0 + 160 * Math.sin(R(20)), stroke: ui.c('warn'), 'stroke-width': 3 }, g);
        ui.s('text', { x: x0 + 120, y: y0 + 30, 'font-size': 13, fill: ui.c('warn') }, g, 'α = 20°（作用線）');
      }
      const t = TERMS.find(t => t[0] === P.k);
      ui.s('text', { x: 590, y: 60, 'font-size': 16, 'font-weight': 700, fill: ui.c('warn') }, g, t[1]);
      desc.textContent = t[1] + '：' + t[2] + '。圖為 m = 6、z = 18 的局部放大。';
    }
    draw();
  });

  // ---------- 3：改進方向 ----------
  const PROB = {
    play: ['自由間隙太大', ['齒條壓塊（yoke）加彈簧或墊片消背隙', '萬向接頭改用針軸承型或無間隙型', '花鍵改錐度花鍵或夾緊式', '球頭改預壓型或使用襯套']],
    heavy: ['方向盤太重', ['降低齒條速比（小齒輪變小）但檢查轉向角', '檢查前輪定位：caster、scrub radius', '軸承取代滑動襯套', '齒條潤滑、檢查壓塊預壓是否過大']],
    mass: ['重量太重', ['齒條改空心管、鋁殼體', '轉向柱改 4130 薄管或 CFRP', '合併支架、減少螺栓數', '降低安全係數前先確認負載']],
    noise: ['有噪音或顆粒感', ['提高齒輪精度等級與齒面粗糙度', '確認接觸比 ≥ 1.2', '萬向接頭相位對齊', '軸承座同軸度檢查']],
  };
  SDK.registerWidget('improveMatrix', function (el) {
    ui.header(el, '問題 → 改進方向', '選一個常見問題，看它在轉向鏈上的位置（亮起的部位）與對應的改進方法。');
    const svg = ui.svg(el, 760, 200), c = ui.controls(el);
    const list = ui.el('ul', {}, el);
    const P = { k: 'play' };
    ui.buttons(c, { options: Object.keys(PROB).map(k => [k, PROB[k][0]]), value: 'play', onChange: v => { P.k = v; draw(); } });
    const g = ui.s('g', {}, svg);
    const parts = [['wheel', '方向盤', 40], ['qr', '快拆', 140], ['col', '轉向柱', 240], ['uj', '萬向接頭', 360], ['pin', '小齒輪', 470], ['rack', '齒條', 580], ['tie', '拉桿球頭', 690]];
    const HL = { play: ['qr', 'uj', 'pin', 'tie'], heavy: ['pin', 'rack', 'tie'], mass: ['col', 'rack', 'wheel'], noise: ['pin', 'uj', 'rack'] };
    function draw() {
      ui.clear(g);
      ui.s('line', { x1: 40, y1: 100, x2: 700, y2: 100, stroke: ui.c('line'), 'stroke-width': 6 }, g);
      parts.forEach(([k, n, x]) => {
        const on = HL[P.k].includes(k);
        ui.s('circle', { cx: x, cy: 100, r: on ? 26 : 20, fill: on ? ui.c('warn') : ui.c('metal2'), stroke: ui.c('metaldark'), opacity: on ? .85 : 1 }, g);
        ui.s('text', { x, y: 150, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': on ? 700 : 400 }, g, n);
      });
      list.innerHTML = PROB[P.k][1].map(s => '<li>' + s + '</li>').join('');
    }
    draw();
  });

  // ---------- 4：設計流程 ----------
  const FLOW = [
    ['需求', '轉向角、轉向比、方向盤扭矩、空間、重量目標'],
    ['選型', '齒輪齒條 / 傘齒輪 / 萬向接頭配置（第 3 章）'],
    ['初估模數', '依扭矩與材料用 Lewis 估 m、b（模數選擇器）'],
    ['幾何', '齒數、轉位、中心距，檢查根切與接觸比'],
    ['強度驗算', '彎曲（Lewis/AGMA）與接觸（Hertz），安全係數'],
    ['精度與背隙', '精度等級、背隙→自由間隙預算 ≤ 7°'],
    ['出圖', '齒輪資料表、公差、熱處理、表面處理'],
  ];
  SDK.registerWidget('designFlow', function (el) {
    ui.header(el, '齒輪設計流程', '按「下一步」走一遍流程；強度不夠時會回到「初估模數」。');
    const svg = ui.svg(el, 760, 230), c = ui.controls(el);
    const desc = ui.el('p', {}, el);
    const P = { i: 0, fail: false };
    ui.button(c, '下一步 →', () => { if (P.i === 4 && !P.fail) { P.fail = true; P.i = 2; } else P.i = (P.i + 1) % FLOW.length; if (P.i === 0) P.fail = false; draw(); });
    ui.button(c, '重來', () => { P.i = 0; P.fail = false; draw(); });
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      FLOW.forEach(([n], k) => {
        const x = 20 + k * 106, y = 70, on = k === P.i;
        ui.s('rect', { x, y, width: 92, height: 50, rx: 10, fill: on ? ui.c('accent') : k < P.i ? ui.c('metal2') : ui.c('panel'), stroke: ui.c('metaldark') }, g);
        ui.s('text', Object.assign({ x: x + 46, y: y + 30, 'text-anchor': 'middle', 'font-size': 13 }, on ? { fill: '#fff' } : {}), g, n);
        if (k < FLOW.length - 1) ui.arrow(g, x + 92, y + 25, x + 106, y + 25, ui.c('muted'), 1.5);
      });
      ui.s('path', { d: 'M 486 120 C 486 190, 252 190, 252 124', fill: 'none', stroke: ui.c('warn'), 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g);
      ui.arrow(g, 252, 140, 252, 122, ui.c('warn'), 2);
      ui.s('text', { x: 369, y: 196, 'text-anchor': 'middle', 'font-size': 12, fill: ui.c('warn') }, g, 'SF 不足 → 加大模數或齒寬、換材料');
      desc.textContent = (P.i + 1) + '. ' + FLOW[P.i][0] + '：' + FLOW[P.i][1] + (P.fail && P.i === 2 ? '（第一次驗算不過，回來加大模數）' : '');
    }
    draw();
  });

  // ---------- 4：精度等級 ----------
  SDK.registerWidget('gearAccuracy', function (el) {
    ui.header(el, '齒輪精度等級與齒形誤差', 'ISO 1328 等級數字越小越精密。拉動等級，看齒形誤差帶（放大示意）與常見加工方式。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { q: 8 };
    ui.slider(c, { label: 'ISO 1328 精度等級', min: 4, max: 11, value: 8, onInput: v => { P.q = v; draw(); } });
    const rF = ui.readout(o, '齒形總誤差 Fα 約'), rP = ui.readout(o, '常見加工');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      // ISO 1328-1:2013 Fα ≈ (3.2√m + 0.22√d + 0.7)·2^((Q−5)/2)，m=1.5、d=21
      const Fa = (3.2 * Math.sqrt(1.5) + 0.22 * Math.sqrt(21) + 0.7) * Math.pow(2, (P.q - 5) / 2);
      const ox = 80, H = 180, band = Fa * 2;
      ui.s('rect', { x: ox, y: 30, width: 300, height: H, fill: 'none', stroke: ui.c('line') }, g);
      ui.s('rect', { x: ox + 150 - band / 2, y: 30, width: band, height: H, fill: ui.c('accent'), opacity: .2 }, g);
      const pts = []; for (let k = 0; k <= 60; k++) { const y = 30 + k / 60 * H; pts.push([ox + 150 + band / 2 * 0.8 * Math.sin(k * 0.5) * Math.cos(k * 0.13), y]); }
      ui.s('path', { d: ui.path(pts), fill: 'none', stroke: ui.c('warn'), 'stroke-width': 2 }, g);
      ui.s('text', { x: ox, y: 228, 'font-size': 11, fill: ui.c('muted') }, g, '齒形展開（理論漸開線＝中線），誤差 ×2 px/µm');
      const proc = P.q <= 5 ? '磨齒' : P.q <= 7 ? '精密滾齒＋刮齒／磨齒' : P.q <= 9 ? '一般滾齒、插齒' : '銑齒、成形刀、線切割（粗）';
      ui.s('text', { x: 430, y: 80, 'font-size': 14 }, g, '等級 ' + P.q + '：' + proc);
      ui.s('text', { x: 430, y: 110, 'font-size': 12, fill: ui.c('muted') }, g, '學生車隊轉向小齒輪常用 7–9 級');
      rF.set(Fa.toFixed(1) + ' µm（m1.5、d21）'); rP.set(proc);
    }
    draw();
  });

  // ---------- 5：應力元素 ----------
  SDK.registerWidget('stressElement', function (el) {
    ui.header(el, '軸表面的應力元素與 von Mises', '軸表面一點同時受彎曲正應力 σ 與扭轉剪應力 τ。拉動看元素變形與 Mohr 圓，等效應力 σ_vm = √(σ² + 3τ²)。');
    const svg = ui.svg(el, 760, 280), c = ui.controls(el), o = ui.outputs(el);
    const P = { s: 120, t: 80 };
    ui.slider(c, { label: '彎曲應力 σ', min: -300, max: 300, step: 5, value: 120, unit: 'MPa', onInput: v => { P.s = v; draw(); } });
    ui.slider(c, { label: '扭轉剪應力 τ', min: 0, max: 200, step: 5, value: 80, unit: 'MPa', onInput: v => { P.t = v; draw(); } });
    const rV = ui.readout(o, 'von Mises σ_vm'), r1 = ui.readout(o, '主應力 σ₁ / σ₂'), rA = ui.readout(o, '主方向角 θp');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const vm = SDK.shaft.vonMises(P.s, P.t), C = P.s / 2, Rr = Math.hypot(P.s / 2, P.t), th = 0.5 * Math.atan2(2 * P.t, P.s) * 180 / Math.PI;
      const cx = 150, cy = 140, a = 50, k = 0.08;
      const sx = P.s * k / 2, sh = P.t * k / 2;
      ui.s('path', { d: ui.path([[cx - a - sx - sh, cy + a], [cx + a + sx - sh, cy + a], [cx + a + sx + sh, cy - a], [cx - a - sx + sh, cy - a]]) + 'Z', fill: ui.c('accent'), opacity: .3, stroke: ui.c('accent'), 'stroke-width': 2 }, g);
      ui.s('rect', { x: cx - a, y: cy - a, width: 2 * a, height: 2 * a, fill: 'none', stroke: ui.c('muted'), 'stroke-dasharray': '4 3' }, g);
      if (P.s) { const d = Math.sign(P.s) * 30; ui.arrow(g, cx + a + 8, cy, cx + a + 8 + d, cy, ui.c('warn'), 2.5); ui.arrow(g, cx - a - 8, cy, cx - a - 8 - d, cy, ui.c('warn'), 2.5); }
      if (P.t) { ui.arrow(g, cx - 30, cy - a - 8, cx + 30, cy - a - 8, ui.c('accent2'), 2.5); ui.arrow(g, cx + 30, cy + a + 8, cx - 30, cy + a + 8, ui.c('accent2'), 2.5); }
      ui.s('text', { x: cx, y: 270, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, '元素變形（誇張）');
      // Mohr
      const mx = 520, my = 140, sc = 100 / Math.max(150, Math.abs(C) + Rr);
      ui.s('line', { x1: mx - 200, y1: my, x2: mx + 200, y2: my, stroke: ui.c('line') }, g);
      ui.s('line', { x1: mx, y1: my - 120, x2: mx, y2: my + 120, stroke: ui.c('line') }, g);
      ui.s('circle', { cx: mx + C * sc, cy: my, r: Rr * sc, fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2 }, g);
      ui.s('line', { x1: mx + P.s * sc, y1: my - P.t * sc, x2: mx, y2: my + P.t * sc, stroke: ui.c('warn'), 'stroke-width': 1.5 }, g);
      ui.s('circle', { cx: mx + (C + Rr) * sc, cy: my, r: 4, fill: ui.c('warn') }, g);
      ui.s('circle', { cx: mx + (C - Rr) * sc, cy: my, r: 4, fill: ui.c('warn') }, g);
      ui.s('text', { x: mx + 190, y: my - 6, 'font-size': 11, 'text-anchor': 'end' }, g, 'σ');
      ui.s('text', { x: mx + 6, y: my - 106, 'font-size': 11 }, g, 'τ');
      ui.s('text', { x: mx - 200, y: 24, 'font-size': 12, 'font-weight': 700 }, g, 'Mohr 圓');
      rV.set(vm.toFixed(0) + ' MPa'); r1.set((C + Rr).toFixed(0) + ' / ' + (C - Rr).toFixed(0) + ' MPa'); rA.set(th.toFixed(1) + '°');
    }
    draw();
  });

  // ---------- 5：軸轂連接 ----------
  const HUB = {
    key: ['平鍵', '鍵側面受壓傳扭；便宜但有應力集中，背隙需鍵槽公差控制（P9/JS9）'],
    spline: ['花鍵', '多齒同時傳扭、可軸向滑動；轉向柱、快拆常用，間隙要選緊配合'],
    press: ['過盈配合', '靠接觸壓力的摩擦傳扭，零間隙；拆裝困難，需計算壓入力'],
    clamp: ['夾緊（開槽夾頭）', '螺栓夾緊產生摩擦；可調、零間隙；萬向接頭常用'],
    pin: ['橫銷', '銷受雙剪；簡單但孔削弱軸，需鉸孔避免間隙'],
  };
  SDK.registerWidget('hubConnections', function (el) {
    ui.header(el, '軸轂連接方式', '選一種連接方式，看剖面與扭矩路徑（紅色箭頭）。間隙配合會在換向時出現死區（動畫中的空轉）。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el);
    const desc = ui.el('p', { class: 'small' }, el);
    const P = { k: 'spline', run: true };
    ui.buttons(c, { options: Object.keys(HUB).map(k => [k, HUB[k][0]]), value: 'spline', onChange: v => { P.k = v; } });
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const cx = 200, cy = 130, Ro = 100, Ri = 45;
      const play = { key: 3, spline: 2, press: 0, clamp: 0, pin: 1.5 }[P.k];
      const shaftA = 20 * Math.sin(t), hubA = Math.abs(shaftA) > play ? shaftA - Math.sign(shaftA) * play : 0;
      const rot = (a, f) => ui.s('g', { transform: `rotate(${a} ${cx} ${cy})` }, g);
      const hg = rot(hubA);
      ui.s('circle', { cx, cy, r: Ro, fill: ui.c('metal'), stroke: ui.c('metaldark') }, hg);
      ui.s('circle', { cx, cy, r: Ri + 2, fill: ui.c('panel2') }, hg);
      ui.s('line', { x1: cx, y1: cy - Ri - 5, x2: cx, y2: cy - Ro, stroke: ui.c('metaldark'), 'stroke-width': 3 }, hg);
      const sg = rot(shaftA);
      ui.s('circle', { cx, cy, r: Ri, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, sg);
      if (P.k === 'key') ui.s('rect', { x: cx - 8, y: cy - Ri - 10, width: 16, height: 22, fill: ui.c('accent') }, sg);
      if (P.k === 'spline') for (let k = 0; k < 12; k++) { const a = k * 30; ui.s('rect', { x: cx - 4, y: cy - Ri - 6, width: 8, height: 10, fill: ui.c('metal2'), stroke: ui.c('metaldark'), transform: `rotate(${a} ${cx} ${cy})` }, sg); }
      if (P.k === 'pin') ui.s('rect', { x: cx - 5, y: cy - Ro + 10, width: 10, height: 2 * Ro - 20, fill: ui.c('accent') }, sg);
      if (P.k === 'clamp') { ui.s('rect', { x: cx + Ro - 10, y: cy - 6, width: 40, height: 12, fill: ui.c('panel2') }, hg); ui.s('rect', { x: cx + Ro - 4, y: cy - 30, width: 10, height: 60, fill: ui.c('metaldark') }, hg); }
      if (P.k === 'press') for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ui.arrow(g, cx + (Ri + 16) * Math.cos(a), cy + (Ri + 16) * Math.sin(a), cx + (Ri + 2) * Math.cos(a), cy + (Ri + 2) * Math.sin(a), ui.c('warn'), 1.5); }
      ui.s('line', { x1: cx, y1: cy, x2: cx, y2: cy - Ri, stroke: ui.c('warn'), 'stroke-width': 3 }, sg);
      // 角度圖
      const ox = 420, oy = 130;
      ui.s('text', { x: ox, y: 30, 'font-size': 12, 'font-weight': 700 }, g, '軸角 vs 轂角');
      ui.s('rect', { x: ox, y: 40, width: 300, height: 180, fill: 'none', stroke: ui.c('line') }, g);
      ui.s('path', { d: ui.path([[ox, oy + 80], [ox + 150 - play * 7, oy], [ox + 150 + play * 7, oy], [ox + 300, oy - 80]]), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2 }, g);
      ui.s('circle', { cx: ox + 150 + shaftA * 7.5, cy: oy - hubA * 4.3, r: 5, fill: ui.c('warn') }, g);
      ui.s('text', { x: ox + 150, y: 238, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, play ? '中間平段＝間隙（死區）' : '零間隙：直線通過原點');
      desc.textContent = HUB[P.k][0] + '：' + HUB[P.k][1];
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });
})();
