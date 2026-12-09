// 補充互動圖：第 10–12 章
(function () {
  const ui = SDK.ui;

  // ---------- 10：樞軸疊層爆炸圖 ----------
  const STACK = [['螺栓 ISO 4762', 'metaldark', 18], ['墊圈 ISO 7089', 'metal', 6], ['支架', 'metal', 30], ['間隔環', 'accent2', 12], ['球頭 rod end', 'accent', 26], ['間隔環', 'accent2', 12], ['支架', 'metal', 30], ['大墊圈 ISO 7093', 'metal', 6], ['尼龍自鎖螺帽', 'metaldark', 16]];
  SDK.registerWidget('smallPartsExplode', function (el) {
    ui.header(el, '一個轉向拉桿樞軸由哪些小零件組成', '拉動「爆炸」看每一層；雙剪安裝＋間隔環讓球頭可以擺動，也符合 FS T 10.2.5。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el);
    const P = { ex: 0.6, run: false };
    const sl = ui.slider(c, { label: '爆炸程度', min: 0, max: 1, step: 0.02, value: 0.6, fmt: v => Math.round(v * 100) + '%', onInput: v => { P.ex = v; P.run = false; } });
    ui.button(c, '▶ 自動組裝／拆解', () => { P.run = !P.run; });
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      if (P.run) { P.ex = (Math.sin(t) + 1) / 2; sl.set(P.ex); }
      let x = 40; const cy = 120;
      STACK.forEach(([n, col, w], i) => {
        const h = i === 0 || i === 8 ? 60 : i === 4 ? 90 : i === 2 || i === 6 ? 140 : 70;
        const xx = x + i * P.ex * 38;
        ui.s('rect', { x: xx, y: cy - h / 2, width: w, height: h, rx: 3, fill: ui.c(col), opacity: .85, stroke: ui.c('metaldark') }, g);
        ui.s('text', { x: xx + w / 2, y: i % 2 ? cy + 100 : cy - 84, 'text-anchor': 'middle', 'font-size': 10 }, g, n);
        x += w;
      });
      ui.s('line', { x1: 20, y1: cy, x2: 740, y2: cy, stroke: ui.c('warn'), 'stroke-dasharray': '6 4' }, g);
      ui.s('text', { x: 24, y: 250, 'font-size': 11, fill: ui.c('muted') }, g, '虛線：螺栓軸線。螺栓光桿段應穿過剪力面（支架與球頭之間），螺牙不要落在剪力面。');
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });

  // ---------- 10：墊圈面壓 ----------
  const WS = { M5: [5, 8.5, 5.5, 10, 15], M6: [6, 10, 6.6, 12, 18], M8: [8, 12.3, 9, 16, 24], M10: [10, 15.3, 11, 20, 30] };
  SDK.registerWidget('washerPressure', function (el) {
    ui.header(el, '有沒有墊圈，鋁件表面壓力差多少', '接觸面積 = 圓環面積。墊圈把外徑放大，同樣的夾緊力下表面壓力大幅下降。');
    const svg = ui.svg(el, 760, 220), c = ui.controls(el), o = ui.outputs(el);
    const P = { s: 'M8', F: 16, wt: 'iso7089', pg: 300 };
    ui.select(c, { label: '螺栓', options: Object.keys(WS).map(k => [k, k + ' 內六角']), value: 'M8', onChange: v => { P.s = v; draw(); } });
    ui.slider(c, { label: '夾緊力 F', min: 2, max: 40, step: 0.5, value: 16, unit: 'kN', fmt: v => v.toFixed(1), onInput: v => { P.F = v; draw(); } });
    ui.buttons(c, { options: [['none', '無墊圈'], ['iso7089', 'ISO 7089'], ['iso7093', 'ISO 7093 大墊圈']], value: 'iso7089', onChange: v => { P.wt = v; draw(); } });
    ui.slider(c, { label: '材料極限面壓 p_G（查 VDI 2230）', min: 100, max: 700, step: 10, value: 300, unit: 'MPa', onInput: v => { P.pg = v; draw(); } });
    const rA = ui.readout(o, '接觸面積'), rP = ui.readout(o, '表面壓力 p');
    const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const [d, dw, dh, w1, w2] = WS[P.s], dout = P.wt === 'none' ? dw : P.wt === 'iso7089' ? w1 : w2;
      const p = SDK.bolt.bearingPressure(P.F * 1000, dout, dh), A = Math.PI / 4 * (dout ** 2 - dh ** 2);
      const cx = 160, cy = 110, k = 3.2;
      ui.s('circle', { cx, cy, r: dout / 2 * k, fill: ui.c('warn'), opacity: Math.min(0.9, 0.15 + p / P.pg * 0.6) }, g);
      ui.s('circle', { cx, cy, r: dh / 2 * k, fill: ui.c('panel2'), stroke: ui.c('metaldark') }, g);
      ui.s('text', { x: cx, y: 210, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, '俯視：紅色環＝壓在鋁件上的面積（越紅壓力越高）');
      const X = v => 360 + v / 700 * 360;
      ui.s('rect', { x: 360, y: 90, width: 360, height: 30, fill: 'none', stroke: ui.c('line') }, g);
      ui.s('rect', { x: 360, y: 90, width: Math.min(360, X(p) - 360), height: 30, fill: p > P.pg ? ui.c('warn') : ui.c('accent3'), opacity: .8 }, g);
      ui.s('line', { x1: X(P.pg), y1: 80, x2: X(P.pg), y2: 130, stroke: ui.c('text'), 'stroke-width': 2 }, g);
      ui.s('text', { x: X(P.pg), y: 74, 'text-anchor': 'middle', 'font-size': 11 }, g, 'p_G ' + P.pg);
      ui.s('text', { x: 360, y: 150, 'font-size': 12 }, g, 'p = F / A_p，需 ≤ p_G');
      rA.set(A.toFixed(0) + ' mm²'); rP.set(p.toFixed(0) + ' MPa');
      w.set(p > P.pg ? '超過極限面壓：鋁件會被壓陷、預緊力流失。加墊圈或改大外徑墊圈。' : '表面壓力在允許值內。', p <= P.pg);
    }
    draw();
  });

  // ---------- 10：墊片吸收公差 ----------
  SDK.registerWidget('shimStack', function (el) {
    ui.header(el, '用墊片吃掉累積公差', '按「加工一批」隨機產生三個零件的實際尺寸，再選墊片組合讓間隙回到目標 0.05–0.15 mm。');
    const svg = ui.svg(el, 760, 200), c = ui.controls(el), o = ui.outputs(el);
    const P = { dims: [0.06, -0.04, 0.03], shims: { 0.05: 0, 0.1: 0, 0.2: 0, 0.3: 1 } };
    ui.button(c, '🎲 加工一批', () => { P.dims = [0, 0, 0].map(() => +(Math.random() * 0.2 - 0.1).toFixed(3)); draw(); });
    [0.05, 0.1, 0.2, 0.3].forEach(s => ui.slider(c, { label: s + ' mm 墊片數', min: 0, max: 4, value: P.shims[s], onInput: v => { P.shims[s] = v; draw(); } }));
    const rG = ui.readout(o, '間隙'); const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      // 殼體深 30.00；零件 A 10、B 12、C 7.6（標稱）；標稱間隙 0.40 需墊片 0.30
      const nom = [10, 12, 7.6], act = nom.map((n, i) => n + P.dims[i]);
      const shim = Object.entries(P.shims).reduce((a, [s, n]) => a + s * n, 0);
      const gap = Math.round((30 - act.reduce((a, b) => a + b, 0) - shim) * 1000) / 1000;
      const k = 22; let x = 30;
      ui.s('rect', { x: 24, y: 40, width: 30 * k + 12, height: 100, fill: 'none', stroke: ui.c('metaldark'), 'stroke-width': 6 }, g);
      act.forEach((a, i) => { ui.s('rect', { x, y: 60, width: a * k, height: 60, fill: ui.c(['metal2', 'accent', 'accent2'][i]), opacity: .7, stroke: ui.c('metaldark') }, g); ui.s('text', { x: x + a * k / 2, y: 95, 'text-anchor': 'middle', 'font-size': 11 }, g, a.toFixed(3)); x += a * k; });
      ui.s('rect', { x, y: 60, width: Math.max(0, shim * k), height: 60, fill: ui.c('warn') }, g);
      ui.s('text', { x: x + 4, y: 52, 'font-size': 11, fill: ui.c('warn') }, g, '墊片 ' + shim.toFixed(2) + ' ＋ 間隙 ' + gap.toFixed(3));
      ui.s('text', { x: 24, y: 170, 'font-size': 12 }, g, '零件實際尺寸偏差：' + P.dims.map(d => (d >= 0 ? '+' : '') + d.toFixed(3)).join('、') + ' mm（殼體內深 30.000，零件標稱 10 + 12 + 7.6）');
      rG.set(gap.toFixed(3) + ' mm');
      w.set(gap < 0 ? '干涉：裝不進去，減少墊片。' : gap > 0.15 ? '間隙太大：多加墊片。' : gap < 0.05 ? '間隙太小，可能卡住。' : '✓ 間隙在目標範圍。', gap >= 0.05 && gap <= 0.15);
    }
    draw();
  });

  // ---------- 10：定位銷 vs 螺栓 ----------
  SDK.registerWidget('dowelAlign', function (el) {
    ui.header(el, '螺栓不能定位，定位銷才能', '重複拆裝 20 次，看上蓋相對下座的位置散佈。螺栓孔比螺栓大 0.5 mm，零件可以在孔內任意偏；銷孔 H7/m6 幾乎沒有間隙。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { mode: 'bolt', pts: [] };
    ui.buttons(c, { options: [['bolt', '只靠螺栓'], ['dowel', '兩支定位銷']], value: 'bolt', onChange: v => { P.mode = v; P.pts = []; } });
    ui.button(c, '↺ 清除', () => { P.pts = []; });
    const rS = ui.readout(o, '位置散佈（最大）'); const g = ui.s('g', {}, svg); let acc = 0;
    function draw() {
      ui.clear(g);
      const cl = P.mode === 'bolt' ? 0.25 : 0.008, k = 300;
      const last = P.pts[P.pts.length - 1] || [0, 0];
      ui.s('rect', { x: 60, y: 60, width: 260, height: 140, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: 60 + last[0] * k, y: 40 + last[1] * k, width: 260, height: 140, fill: ui.c('accent'), opacity: .3, stroke: ui.c('accent') }, g);
      [[90, 70], [290, 70], [90, 190], [290, 190]].forEach(([x, y]) => ui.s('circle', { cx: x, cy: y, r: P.mode === 'bolt' ? 9 : 7, fill: 'none', stroke: ui.c('metaldark') }, g));
      if (P.mode === 'dowel') { ui.s('circle', { cx: 120, cy: 130, r: 6, fill: ui.c('warn') }, g); ui.s('rect', { x: 255, y: 124, width: 12, height: 12, fill: ui.c('warn'), transform: 'rotate(45 261 130)' }, g); ui.s('text', { x: 100, y: 155, 'font-size': 10 }, g, '圓銷'); ui.s('text', { x: 240, y: 155, 'font-size': 10 }, g, '菱形銷'); }
      const cx = 560, cy = 130;
      ui.s('circle', { cx, cy, r: cl * k, fill: 'none', stroke: ui.c('line'), 'stroke-dasharray': '4 3' }, g);
      P.pts.forEach(([x, y]) => ui.s('circle', { cx: cx + x * k, cy: cy + y * k, r: 4, fill: ui.c(P.mode === 'bolt' ? 'warn' : 'accent3') }, g));
      ui.s('text', { x: cx, y: 230, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, '每次拆裝後的位置（×300 放大）');
      const mx = P.pts.reduce((a, [x, y]) => Math.max(a, Math.hypot(x, y)), 0);
      rS.set('±' + (mx).toFixed(3) + ' mm');
    }
    ui.loop(el, (t, dt) => { acc += dt; if (acc > 0.35 && P.pts.length < 20) { acc = 0; const cl = P.mode === 'bolt' ? 0.25 : 0.008, a = Math.random() * 2 * Math.PI, r = Math.sqrt(Math.random()) * cl; P.pts.push([r * Math.cos(a), r * Math.sin(a)]); } draw(); });
    draw();
  });

  // ---------- 11：設計鎖定成本 ----------
  SDK.registerWidget('costCommit', function (el) {
    ui.header(el, '成本在設計階段就被決定', '拖動專案進度：實際花掉的錢（藍）在後期才發生，但被「鎖定」的成本（紅）在設計階段就到了約 70%。越晚改設計，越貴。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { x: 0.3 };
    ui.slider(c, { label: '專案進度', min: 0, max: 1, step: 0.01, value: 0.3, fmt: v => ['概念', '設計', '出圖', '加工', '組裝測試'][Math.min(4, Math.floor(v * 5))], onInput: v => { P.x = v; draw(); } });
    const rL = ui.readout(o, '已鎖定成本'), rS = ui.readout(o, '已花費'), rC = ui.readout(o, '此時改設計的代價');
    const g = ui.s('g', {}, svg);
    const lock = x => 1 - Math.exp(-4.5 * x), spent = x => Math.pow(x, 2.6), change = x => Math.pow(10, x * 2.5);
    function draw() {
      ui.clear(g);
      const ox = 60, oy = 200, W = 640, H = 160, X = x => ox + x * W, Y = v => oy - v * H;
      ['概念', '設計', '出圖', '加工', '組裝測試'].forEach((n, i) => ui.s('text', { x: X(i / 5 + 0.1), y: oy + 18, 'text-anchor': 'middle', 'font-size': 11 }, g, n));
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      const curve = (f, col) => ui.s('path', { d: ui.path(Array.from({ length: 101 }, (_, k) => [X(k / 100), Y(f(k / 100))])), fill: 'none', stroke: ui.c(col), 'stroke-width': 2.5 }, g);
      curve(lock, 'warn'); curve(spent, 'accent');
      ui.s('line', { x1: X(P.x), y1: oy, x2: X(P.x), y2: oy - H - 10, stroke: ui.c('text'), 'stroke-dasharray': '4 3' }, g);
      ui.s('text', { x: X(0.02), y: Y(0.95), 'font-size': 12, fill: ui.c('warn') }, g, '被鎖定的成本');
      ui.s('text', { x: X(0.72), y: Y(0.3), 'font-size': 12, fill: ui.c('accent') }, g, '實際花費');
      rL.set(Math.round(lock(P.x) * 100) + '%'); rS.set(Math.round(spent(P.x) * 100) + '%'); rC.set('×' + change(P.x).toFixed(0) + '（相對概念階段，示意）');
    }
    draw();
  });

  // ---------- 11：特徵成本 ----------
  const FEAT = [['small', '內角 R0.5（需 Ø1 刀）', 1.2], ['deep', '口袋深 6×刀徑', 0.9], ['thin', '0.8 mm 薄壁', 0.7], ['hole', '深 12D 小孔', 0.6], ['face', '六個面都有特徵', 1.5], ['tight', '全部 ±0.01', 1.4], ['fillet', '外邊全部 3D 圓角', 0.5], ['text', '雕刻文字', 0.3]];
  SDK.registerWidget('featureCost', function (el) {
    ui.header(el, '特徵成本比較', '從一個基本支架（成本 1.0）開始，勾選設計特徵，看相對加工成本與時間怎麼堆疊（典型比例，示意）。');
    const svg = ui.svg(el, 760, 230), c = ui.controls(el), o = ui.outputs(el);
    const on = new Set(['small', 'tight']);
    FEAT.forEach(([k, n]) => { const b = ui.el('label', { class: 'w-ctl', style: 'flex-direction:row;gap:.4rem;align-items:center' }, c); const cb = ui.el('input', { type: 'checkbox' }, b); cb.checked = on.has(k); ui.el('span', {}, b, n); cb.addEventListener('change', () => { cb.checked ? on.add(k) : on.delete(k); draw(); }); });
    const rT = ui.readout(o, '相對成本'); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      let x = 40; const y = 90, k = 110;
      ui.s('rect', { x, y, width: k, height: 50, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g); ui.s('text', { x: x + k / 2, y: y + 30, 'text-anchor': 'middle', 'font-size': 12 }, g, '基本 1.0'); x += k;
      let tot = 1;
      FEAT.filter(f => on.has(f[0])).forEach(([kk, n, v], i) => { ui.s('rect', { x, y, width: v * k, height: 50, fill: ui.c(['warn', 'accent', 'accent2', 'accent3'][i % 4]), opacity: .75, stroke: ui.c('metaldark') }, g); ui.s('text', { x: x + v * k / 2, y: i % 2 ? y + 72 : y - 10, 'text-anchor': 'middle', 'font-size': 10 }, g, n.split('（')[0] + ' +' + v); x += v * k; tot += v; });
      ui.s('text', { x: 40, y: 210, 'font-size': 13 }, g, '總計 ×' + tot.toFixed(1) + '：每拿掉一個非必要特徵，就是直接省下的加工時間。');
      rT.set('×' + tot.toFixed(1));
    }
    draw();
  });

  // ---------- 11：裝夾次數 ----------
  const FACES = ['上', '下', '前', '後', '左', '右'];
  SDK.registerWidget('setupCount', function (el) {
    ui.header(el, '特徵在幾個面上 = 要裝夾幾次', '點選有特徵的面。每多一個方向就要翻面重新夾一次、重新找基準，時間增加，兩次裝夾之間的位置誤差也會累積。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const on = new Set(['上']);
    FACES.forEach(f => { const b = ui.el('label', { class: 'w-ctl', style: 'flex-direction:row;gap:.4rem;align-items:center' }, c); const cb = ui.el('input', { type: 'checkbox' }, b); cb.checked = on.has(f); ui.el('span', {}, b, f + '面'); cb.addEventListener('change', () => { cb.checked ? on.add(f) : on.delete(f); }); });
    const rN = ui.readout(o, '3 軸裝夾次數'), rE = ui.readout(o, '位置誤差累積（估）');
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const list = FACES.filter(f => on.has(f)), n = Math.max(1, list.length), cur = list[Math.floor(t / 1.5) % n] || '上';
      const rotMap = { 上: 0, 下: 180, 前: 90, 後: -90, 左: 90, 右: -90 };
      const cx = 200, cy = 130;
      ui.s('rect', { x: cx - 110, y: cy + 30, width: 220, height: 50, fill: ui.c('metaldark') }, g);
      ui.s('text', { x: cx, y: cy + 100, 'text-anchor': 'middle', 'font-size': 11 }, g, '虎鉗');
      const gg = ui.s('g', { transform: `rotate(${rotMap[cur] * 0.15} ${cx} ${cy})` }, g);
      ui.s('rect', { x: cx - 70, y: cy - 60, width: 140, height: 90, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, gg);
      ui.s('text', { x: cx, y: cy - 10, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }, gg, '加工「' + cur + '」面');
      ui.s('rect', { x: cx - 8, y: cy - 120, width: 16, height: 55, fill: ui.c('accent') }, g);
      list.forEach((f, i) => ui.s('text', { x: 440, y: 60 + i * 24, 'font-size': 13, fill: f === cur ? ui.c('warn') : ui.c('muted') }, g, (i + 1) + '. 裝夾 → 加工' + f + '面'));
      rN.set(list.length + ' 次'); rE.set('±' + (0.01 * Math.sqrt(Math.max(0, list.length - 1))).toFixed(3) + ' mm（每次重新找正約 ±0.01）');
    }
    ui.loop(el, (tt, dt) => { t += dt; draw(); });
    draw();
  });

  // ---------- 12：流程 ----------
  const STEPS = [['下料', '帶鋸切 Ø30 棒料，留餘量 2 mm', 32], ['粗車', '去除大部分材料，留 0.3 mm', 30.6], ['調質', 'SCM440 淬火回火 28–32 HRC，可能變形 0.05', 30.65], ['精車', '軸承軸頸車到 Ø20 k6 前留 0.1 研磨量', 20.1], ['研磨', '軸頸研磨到 Ø20 +0.015/+0.002', 20.008], ['表面處理', '發黑防鏽（尺寸不變）', 20.008], ['檢驗', '分厘卡量 3 處、量表量跳動', 20.008]];
  SDK.registerWidget('processFlow', function (el) {
    ui.header(el, '一支轉向軸的加工流程', '按播放或拖動步驟，看工件在每一步的狀態與尺寸。');
    const svg = ui.svg(el, 760, 230), c = ui.controls(el), o = ui.outputs(el);
    const P = { i: 0, run: true };
    const sl = ui.slider(c, { label: '步驟', min: 0, max: STEPS.length - 1, value: 0, fmt: v => STEPS[v][0], onInput: v => { P.i = v; P.run = false; } });
    ui.button(c, '⏯ 播放', () => (P.run = !P.run));
    const rD = ui.readout(o, '軸頸直徑'); const desc = ui.el('p', { class: 'small' }, el); const g = ui.s('g', {}, svg); let acc = 0;
    function draw() {
      ui.clear(g);
      STEPS.forEach(([n], k) => { ui.s('rect', { x: 20 + k * 104, y: 20, width: 96, height: 32, rx: 8, fill: k === P.i ? ui.c('accent') : k < P.i ? ui.c('metal2') : ui.c('panel'), stroke: ui.c('metaldark') }, g); ui.s('text', Object.assign({ x: 68 + k * 104, y: 41, 'text-anchor': 'middle', 'font-size': 12 }, k === P.i ? { fill: '#fff' } : {}), g, n); });
      const d = STEPS[P.i][2], cy = 140, sc = 3;
      const body = P.i === 0 ? [[80, 32, 520]] : [[80, 30.6, 140], [220, P.i >= 3 ? d : 30.6, 160], [380, 30.6, 220]];
      body.forEach(([x, dd, L]) => ui.s('rect', { x, y: cy - dd * sc / 2, width: L, height: dd * sc, fill: P.i === 2 ? ui.c('accent2') : P.i === 5 ? ui.c('metaldark') : ui.c('metal2'), stroke: ui.c('metaldark'), opacity: P.i === 5 ? .7 : 1 }, g));
      if (P.i === 4) ui.s('circle', { cx: 300, cy: cy - 70, r: 26, fill: ui.c('muted'), opacity: .7 }, g);
      if (P.i === 6) { ui.s('rect', { x: 290, y: cy - 60, width: 20, height: 18, fill: ui.c('accent') }, g); ui.s('text', { x: 320, y: cy - 46, 'font-size': 11 }, g, '量測'); }
      rD.set('Ø' + d.toFixed(3) + ' mm'); desc.textContent = STEPS[P.i][0] + '：' + STEPS[P.i][1];
    }
    ui.loop(el, (t, dt) => { if (P.run) { acc += dt; if (acc > 1.6) { acc = 0; P.i = (P.i + 1) % STEPS.length; sl.set(P.i); } } draw(); });
    draw();
  });

  // ---------- 12：展成法包絡 ----------
  SDK.registerWidget('envelopeGen', function (el) {
    ui.header(el, '展成法：齒形是刀具軌跡的包絡線', '齒條刀具一邊平移、齒胚一邊旋轉（純滾動）。把刀具每個瞬間的位置疊起來，留下的空白邊界就是漸開線齒形。齒數少時會看到根切。');
    const svg = ui.svg(el, 760, 280), c = ui.controls(el);
    const P = { z: 18, n: 24, run: true, x: 0 };
    ui.slider(c, { label: '齒數 z', min: 8, max: 30, value: 18, onInput: v => { P.z = v; } });
    ui.slider(c, { label: '轉位係數 x', min: -0.3, max: 0.6, step: 0.05, value: 0, fmt: v => v.toFixed(2), onInput: v => { P.x = v; } });
    ui.button(c, '⏯ 動畫', () => (P.run = !P.run));
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const m = 1, r = P.z * m / 2, sc = 190 / r, cx = 380, cy = 70 + r * sc;
      const a20 = 20 * Math.PI / 180, yp = r + P.x * m;
      const tooth = phi => { // 齒條刀（固定座標）平移 −r·φ，再轉到齒胚座標（轉 −φ）
        const out = [], shift = -r * phi, hw = Math.PI * m / 4;
        for (let i = -2; i <= 2; i++) {
          const xc = i * Math.PI * m + shift;
          [[xc - hw - m * Math.tan(a20), yp + m], [xc - hw + 1.25 * m * Math.tan(a20), yp - 1.25 * m], [xc + hw - 1.25 * m * Math.tan(a20), yp - 1.25 * m], [xc + hw + m * Math.tan(a20), yp + m]].forEach(([x, y]) => {
            const X = x * Math.cos(-phi) - y * Math.sin(-phi), Y = x * Math.sin(-phi) + y * Math.cos(-phi);
            out.push([cx + X * sc, cy - Y * sc]);
          });
        }
        const cap = (x, y) => { const X = x * Math.cos(-phi) - y * Math.sin(-phi), Y = x * Math.sin(-phi) + y * Math.cos(-phi); return [cx + X * sc, cy - Y * sc]; };
        const x0 = -2 * Math.PI * m + shift - Math.PI * m / 2, x1 = 2 * Math.PI * m + shift + Math.PI * m / 2;
        return [cap(x0, yp + m), ...out, cap(x1, yp + m), cap(x1, yp + 4 * m), cap(x0, yp + 4 * m)];
      };
      ui.s('circle', { cx, cy, r: (r + m + P.x * m) * sc, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      const span = 2.6 / r, steps = 60, cur = -span + ((t * 0.25) % 1) * 2 * span;
      for (let k = 0; k <= steps; k++) { const ph = -span + 2 * span * k / steps; if (ph > cur) break; ui.s('path', { d: ui.path(tooth(ph)) + 'Z', fill: ui.c('panel2'), stroke: 'none' }, g); }
      ui.s('path', { d: ui.path(tooth(cur)) + 'Z', fill: ui.c('warn'), opacity: .35, stroke: ui.c('warn'), 'stroke-width': 2 }, g);
      ui.s('circle', { cx, cy, r: r * sc, fill: 'none', stroke: ui.c('text'), 'stroke-dasharray': '4 4' }, g);
      ui.s('text', { x: 20, y: 24, 'font-size': 12 }, g, '紅：目前的齒條刀具　灰：被刀具掃過切掉的區域　留下的就是齒形　虛線：節圓');
      ui.s('text', { x: 20, y: 270, 'font-size': 11, fill: P.z < 17 && P.x < (17 - P.z) / 17 ? ui.c('warn') : ui.c('muted') }, g, P.z < 17 && P.x < (17 - P.z) / 17 ? 'z < 17 且轉位不足：刀尖會切入齒根（根切）' : '無根切');
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });

  // ---------- 12：陽極處理增厚 ----------
  SDK.registerWidget('anodizeGrowth', function (el) {
    ui.header(el, '陽極處理會讓孔變小', '陽極膜約一半長在原表面外、一半往內轉化。孔徑每邊少「外長量」，直徑少兩倍。H7 孔的公差只有 21 µm，很容易被吃掉。');
    const svg = ui.svg(el, 760, 230), c = ui.controls(el), o = ui.outputs(el);
    const P = { t: 15, type: 'II', d: 20.010 };
    ui.buttons(c, { options: [['II', '一般陽極 Type II'], ['III', '硬陽極 Type III']], value: 'II', onChange: v => { P.type = v; draw(); } });
    ui.slider(c, { label: '膜厚', min: 5, max: 60, value: 15, unit: 'µm', onInput: v => { P.t = v; draw(); } });
    ui.slider(c, { label: '處理前孔徑', min: 20.000, max: 20.060, step: 0.001, value: 20.010, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.d = v; draw(); } });
    const rA = ui.readout(o, '處理後孔徑'), rJ = ui.readout(o, 'H7 判定（20.000–20.021）');
    const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const outF = P.type === 'II' ? 0.33 : 0.5, grow = P.t * outF / 1000, after = P.d - 2 * grow, ok = after >= 20 && after <= 20.021;
      const y = 120, k = 3;
      ui.s('rect', { x: 60, y: y - 80, width: 300, height: 80, fill: ui.c('metal') }, g);
      ui.s('rect', { x: 60, y: y - 80 + 80 - P.t * k * (1 - outF), width: 300, height: P.t * k, fill: ui.c('accent2'), opacity: .7 }, g);
      ui.s('line', { x1: 50, y1: y, x2: 370, y2: y, stroke: ui.c('text'), 'stroke-dasharray': '5 4' }, g);
      ui.s('text', { x: 376, y: y + 4, 'font-size': 11 }, g, '原表面');
      ui.s('text', { x: 60, y: 190, 'font-size': 11, fill: ui.c('muted') }, g, '孔壁剖面放大：紫＝陽極膜（' + Math.round(outF * 100) + '% 往外長）');
      const X = v => 460 + (v - 19.98) / 0.08 * 260;
      ui.s('rect', { x: X(20), y: 90, width: X(20.021) - X(20), height: 40, fill: ui.c('accent3'), opacity: .3 }, g);
      ui.s('circle', { cx: X(P.d), cy: 100, r: 6, fill: ui.c('muted') }, g); ui.s('circle', { cx: X(after), cy: 120, r: 6, fill: ok ? ui.c('accent3') : ui.c('warn') }, g);
      ui.s('text', { x: X(20), y: 80, 'font-size': 11 }, g, 'H7 公差帶');
      rA.set(after.toFixed(4) + ' mm'); rJ.set(ok ? '✓ 合格' : '✗ 不合格');
      w.set(ok ? '處理後仍在公差內。' : '處理後超出 H7：配合面請遮蔽（masking）不處理，或處理前把孔做大 2×外長量。', ok);
    }
    draw();
  });

  // ---------- 12：機具與刀具 ----------
  const TOOLS = {
    endmill: ['立銑刀', '側刃與底刃切削，做輪廓、口袋、平面', 'mill'], ballnose: ['球刀', '刀尖是半球，做 3D 曲面', 'ball'], drill: ['鑽頭', '118° 鑽尖，先打中心孔再鑽', 'drill'], reamer: ['鉸刀', '在鑽好的孔上切掉 0.1–0.3 mm 得到 H7', 'reamer'], tap: ['螺絲攻', '加工內螺紋；盲孔要多鑽 3 牙深', 'tap'], insert: ['車刀片', '車床用，可換刃；刀尖 R 影響粗糙度', 'insert'], torque: ['扭力扳手', '依規定扭矩鎖緊；使用後歸零存放', 'wrench'],
  };
  SDK.registerWidget('toolPicker', function (el) {
    ui.header(el, '刀具與手工具圖鑑', '點選名稱看示意圖與用途；部分刀具有切削動畫。');
    const svg = ui.svg(el, 760, 220), c = ui.controls(el); const desc = ui.el('p', {}, el);
    const P = { k: 'endmill' };
    ui.buttons(c, { options: Object.keys(TOOLS).map(k => [k, TOOLS[k][0]]), value: 'endmill', onChange: v => { P.k = v; } });
    const g = ui.s('g', {}, svg); let t = 0;
    function draw() {
      ui.clear(g);
      const [n, d, kind] = TOOLS[P.k], cx = 300, sp = (t * 6) % 1;
      if (kind === 'mill' || kind === 'ball' || kind === 'reamer' || kind === 'tap' || kind === 'drill') {
        ui.s('rect', { x: cx - 30, y: 20, width: 60, height: 60, fill: ui.c('metaldark') }, g);
        const L = 110, x0 = cx - 18;
        ui.s('rect', { x: x0, y: 80, width: 36, height: L, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        for (let k = 0; k < 7; k++) { const y = 84 + ((k / 7 + sp) % 1) * (L - 10); if (kind === 'tap') ui.s('line', { x1: x0 - 4, y1: y, x2: x0 + 40, y2: y + 6, stroke: ui.c('metaldark'), 'stroke-width': 3 }, g); else ui.s('line', { x1: x0, y1: y, x2: x0 + 36, y2: y + 16, stroke: ui.c('metaldark'), 'stroke-width': kind === 'reamer' ? 1 : 2 }, g); }
        if (kind === 'ball') ui.s('path', { d: `M${x0},${80 + L} A18,18 0 0 0 ${x0 + 36},${80 + L}`, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        if (kind === 'drill') ui.s('path', { d: `M${x0},${80 + L} L${cx},${80 + L + 11} L${x0 + 36},${80 + L} Z`, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      } else if (kind === 'insert') {
        ui.s('path', { d: `M${cx - 50},120 L${cx},70 L${cx + 50},120 L${cx},170 Z`, fill: ui.c('accent'), opacity: .7, stroke: ui.c('accent') }, g);
        ui.s('circle', { cx, cy: 120, r: 12, fill: ui.c('panel2'), stroke: ui.c('metaldark') }, g);
        ui.s('text', { x: cx + 60, y: 74, 'font-size': 11 }, g, '刀尖 R0.4 / R0.8');
      } else {
        const a = Math.sin(t * 2) * 0.3;
        ui.s('rect', { x: cx - 140, y: 110, width: 240, height: 18, rx: 9, fill: ui.c('metaldark'), transform: `rotate(${a * 30} ${cx + 90} 119)` }, g);
        ui.s('circle', { cx: cx + 100, cy: 119, r: 22, fill: 'none', stroke: ui.c('metaldark'), 'stroke-width': 6 }, g);
        ui.s('text', { x: cx - 140, y: 160, 'font-size': 12 }, g, '設定值到 → 「喀」一聲就停');
      }
      ui.s('text', { x: 480, y: 90, 'font-size': 18, 'font-weight': 700 }, g, n);
      desc.textContent = n + '：' + d;
    }
    ui.loop(el, (tt, dt) => { t += dt * 0.3; draw(); });
    draw();
  });
})();
