// 第 9、10 章：螺紋、鎖緊扭矩、接合圖、襯套壓入
(function () {
  const ui = SDK.ui, B = SDK.bolt;
  const SIZES = { M4: [4, 0.7], M5: [5, 0.8], M6: [6, 1.0], M8: [8, 1.25], M10: [10, 1.5], M12: [12, 1.75], 'M8×1': [8, 1.0], 'M10×1.25': [10, 1.25] };
  const sizeOpts = Object.keys(SIZES).map(k => [k, k + (k.includes('×') ? '（細牙）' : '')]);

  // ---------- 螺紋剖析 ----------
  SDK.registerWidget('threadAnatomy', function (el) {
    ui.header(el, 'ISO 公制螺紋剖面', '60° 牙型。大徑 d、節徑 d₂、小徑 d₃ 與螺距 P 的關係；下方檢查螺栓伸出螺帽的牙數（FS T 10.2.4 要求至少 2 牙）。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { size: 'M8', protrude: 3 };
    ui.select(c, { label: '規格', options: sizeOpts, value: 'M8', onChange: v => { P.size = v; draw(); } });
    ui.slider(c, { label: '伸出螺帽長度', min: 0, max: 8, step: 0.25, value: 3, unit: 'mm', fmt: v => v.toFixed(2), onInput: v => { P.protrude = v; draw(); } });
    const rD2 = ui.readout(o, '節徑 d₂'), rD3 = ui.readout(o, '小徑 d₃'), rAs = ui.readout(o, '應力面積 As'), rN = ui.readout(o, '伸出牙數');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const [d, p] = SIZES[P.size], t = B.threadDims(d, p);
      // 左：放大牙型（3 個螺距）
      const sc = 90 / p, ox = 40, base = 230;
      const yOf = r => base - (r - t.d3 / 2) * sc;
      const pts = [];
      for (let k = 0; k < 3; k++) {
        const x0 = ox + k * p * sc;
        // 一個螺距：根(平) → 斜邊 → 頂(平 P/8) → 斜邊 → 根
        const root = t.d3 / 2, crest = d / 2, flank = (crest - root) * Math.tan(Math.PI / 6) * sc;
        const flatTop = p / 8 * sc, flatRoot = p * sc - 2 * flank - flatTop;
        pts.push([x0, yOf(root)], [x0 + flatRoot / 2, yOf(root)], [x0 + flatRoot / 2 + flank, yOf(crest)], [x0 + flatRoot / 2 + flank + flatTop, yOf(crest)], [x0 + flatRoot / 2 + 2 * flank + flatTop, yOf(root)], [x0 + p * sc, yOf(root)]);
      }
      const end = ox + 3 * p * sc;
      ui.s('path', { d: ui.path([[ox, base + 30], ...pts, [end, base + 30]]) + 'Z', fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      [[d / 2, '大徑 d/2', 'text'], [t.d2 / 2, '節徑 d₂/2', 'accent'], [t.d3 / 2, '小徑 d₃/2', 'accent2']].forEach(([r, lab, col]) => {
        ui.s('line', { x1: ox - 10, y1: yOf(r), x2: end + 10, y2: yOf(r), stroke: ui.c(col), 'stroke-dasharray': '5 4' }, g);
        ui.s('text', { x: end + 14, y: yOf(r) + 4, 'font-size': 12, fill: ui.c(col) }, g, lab);
      });
      // 螺距標示
      const x1 = ox + (pts[2][0] - ox), x2 = x1 + p * sc;
      ui.arrow(g, x1, 50, x2, 50, ui.c('warn'), 1.5); ui.arrow(g, x2, 50, x1, 50, ui.c('warn'), 1.5);
      ui.s('text', { x: (x1 + x2) / 2, y: 42, 'text-anchor': 'middle', 'font-size': 12, fill: ui.c('warn') }, g, 'P = ' + p + ' mm');
      ui.s('text', { x: ox, y: base + 50, 'font-size': 12, fill: ui.c('muted') }, g, '牙角 60°，牙頂平台 P/8、牙底平台 P/4（基本牙型）');
      // 右：螺栓伸出螺帽（示意，不依比例）
      const cxr = 600, s2 = 7, bd = d * s2 / 2, nutH = 0.8 * d * s2, ext = P.protrude * s2;
      const yH = 50, yC = 66, yN = 126, yE = yN + nutH;
      ui.s('rect', { x: cxr - bd, y: yC, width: 2 * bd, height: yE - yC + ext, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: cxr - 90, y: yC, width: 180, height: yN - yC, fill: ui.c('metal'), stroke: ui.c('metaldark'), opacity: .85 }, g);
      ui.s('text', { x: cxr - 84, y: yC + 34, 'font-size': 11 }, g, '被夾件');
      ui.s('rect', { x: cxr - bd * 1.6, y: yH, width: bd * 3.2, height: yC - yH, fill: ui.c('metaldark') }, g);
      ui.s('rect', { x: cxr - bd * 1.8, y: yN, width: bd * 3.6, height: nutH, fill: ui.c('metaldark'), opacity: .8 }, g);
      ui.s('text', { x: cxr + bd * 1.8 + 6, y: yN + nutH / 2 + 4, 'font-size': 11 }, g, '鎖緊螺帽');
      const n = P.protrude / p;
      for (let k = 1; k <= Math.floor(n); k++) { const y = yE + k * p * s2; ui.s('line', { x1: cxr - bd, y1: y - 2, x2: cxr + bd, y2: y + 2, stroke: ui.c('text') }, g); }
      if (ext > 0) { ui.s('line', { x1: cxr + bd + 4, y1: yE, x2: cxr + bd + 4, y2: yE + ext, stroke: n >= 2 ? ui.c('accent3') : ui.c('warn'), 'stroke-width': 2 }, g); }
      ui.s('text', { x: cxr + bd + 10, y: yE + ext / 2 + 4, 'font-size': 12, fill: n >= 2 ? ui.c('accent3') : ui.c('warn') }, g, '露出 ' + n.toFixed(1) + ' 牙');
      rD2.set(t.d2.toFixed(3) + ' mm'); rD3.set(t.d3.toFixed(3) + ' mm'); rAs.set(B.stressArea(d, p).toFixed(1) + ' mm²'); rN.set(n.toFixed(1));
      w.set(n >= 2 ? '伸出 ≥ 2 牙，符合 FS T 10.2.4。' : '伸出不足 2 牙：FS T 10.2.4 要求螺栓穿過鎖緊螺帽後至少露出 2 牙。', n >= 2);
    }
    draw();
  });

  // ---------- 扭矩與預緊力 ----------
  const FRICTION = [['0.12', '潤滑（MoS₂ / 油）K≈0.12'], ['0.15', '輕油 K≈0.15'], ['0.2', '乾燥、黑皮 K≈0.20'], ['0.25', '鍍鋅乾燥 K≈0.25'], ['0.3', '不鏽鋼乾燥 K≈0.30']];
  SDK.registerWidget('boltTorque', function (el) {
    ui.header(el, '鎖緊扭矩 → 預緊力', 'T = K·F·d。同樣的扭力扳手設定，摩擦係數不同，夾緊力可以差到一倍。目標通常是保證負荷的 75%。');
    const svg = ui.svg(el, 760, 260), c = ui.controls(el), o = ui.outputs(el);
    const P = { size: 'M8', grade: '8.8', T: 20, K: 0.2 };
    ui.select(c, { label: '規格', options: sizeOpts, value: 'M8', onChange: v => { P.size = v; draw(); } });
    ui.buttons(c, { options: [['8.8', '8.8'], ['10.9', '10.9'], ['12.9', '12.9']], value: '8.8', onChange: v => { P.grade = v; draw(); } });
    ui.select(c, { label: '螺紋狀態', options: FRICTION, value: '0.2', onChange: v => { P.K = +v; draw(); } });
    ui.slider(c, { label: '鎖緊扭矩 T', min: 1, max: 120, step: 0.5, value: 20, unit: 'N·m', fmt: v => v.toFixed(1), onInput: v => { P.T = v; draw(); } });
    const rF = ui.readout(o, '預緊力 F'), rU = ui.readout(o, '佔保證負荷'), rT = ui.readout(o, '75% 保證負荷所需扭矩');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const [d, p] = SIZES[P.size], Fp = B.proofLoad(d, p, P.grade), F = B.preloadFromTorque(P.T, d, P.K), u = F / Fp;
      const Tt = B.torqueFromPreload(0.75 * Fp, d, P.K);
      // 扭矩去向
      ui.s('text', { x: 20, y: 24, 'font-size': 13, 'font-weight': 700 }, g, '扭矩去哪裡了？（典型比例）');
      const parts = [[0.5, '螺頭/螺帽座面摩擦', 'warn'], [0.4, '螺紋摩擦', 'accent2'], [0.1, '真正拉長螺栓（產生預緊力）', 'accent3']];
      let x = 20;
      parts.forEach(([f, lab, col], i) => { const wd = 700 * f; ui.s('rect', { x, y: 36, width: wd, height: 26, fill: ui.c(col), opacity: .8 }, g); ui.s('text', i === 2 ? { x: 720, y: 80, 'font-size': 11, 'text-anchor': 'end' } : { x: x + 6, y: 80, 'font-size': 11 }, g, Math.round(f * 100) + '% ' + lab); x += wd; });
      // 預緊力條 vs 保證負荷，並畫出 K 分佈
      ui.s('text', { x: 20, y: 118, 'font-size': 13, 'font-weight': 700 }, g, '同一扭矩、不同 K 的預緊力');
      const X = v => 20 + v / (1.3 * Fp) * 700;
      FRICTION.forEach(([k, lab], i) => {
        const f = B.preloadFromTorque(P.T, d, +k), y = 128 + i * 22;
        ui.s('rect', { x: 20, y, width: Math.max(0, X(f) - 20), height: 16, rx: 3, fill: +k === P.K ? ui.c('accent') : ui.c('line') }, g);
        ui.s('text', { x: Math.min(X(f), 640) + 6, y: y + 12, 'font-size': 11 }, g, 'K=' + k + '：' + (f / 1000).toFixed(1) + ' kN');
      });
      [[0.75, '75%'], [1, '保證負荷']].forEach(([f, lab]) => { ui.s('line', { x1: X(f * Fp), y1: 124, x2: X(f * Fp), y2: 240, stroke: ui.c('warn'), 'stroke-dasharray': f === 1 ? '' : '5 4', 'stroke-width': 1.5 }, g); ui.s('text', { x: X(f * Fp), y: 254, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('warn') }, g, lab); });
      rF.set((F / 1000).toFixed(2) + ' kN'); rU.set((u * 100).toFixed(0) + ' %'); rT.set(Tt.toFixed(1) + ' N·m');
      w.set(u > 1 ? '超過保證負荷：螺栓可能已降伏，請降低扭矩。' : u < 0.5 ? '預緊力偏低：振動下容易鬆脫或接合面分離。' : '預緊力在合理範圍（50–100% 保證負荷）。', u >= 0.5 && u <= 1);
    }
    draw();
  });

  // ---------- 接合圖 ----------
  SDK.registerWidget('jointDiagram', function (el) {
    ui.header(el, '螺栓接合圖（joint diagram）', '螺栓像彈簧被拉長，被夾件像彈簧被壓縮。外力 P 進來時，螺栓只多分到 C·P，其餘是被夾件「卸壓」。P 大到讓被夾件壓力歸零，接合面就分離。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { Fi: 10, ratio: 0.25, Pext: 5 };
    ui.slider(c, { label: '預緊力 Fi', min: 2, max: 20, step: 0.5, value: 10, unit: 'kN', fmt: v => v.toFixed(1), onInput: v => { P.Fi = v; draw(); } });
    ui.slider(c, { label: '剛性比 C = kb/(kb+kc)', min: 0.1, max: 0.6, step: 0.01, value: 0.25, fmt: v => v.toFixed(2), onInput: v => { P.ratio = v; draw(); } });
    ui.slider(c, { label: '外力 P（拉開方向）', min: 0, max: 30, step: 0.5, value: 5, unit: 'kN', fmt: v => v.toFixed(1), onInput: v => { P.Pext = v; draw(); } });
    const rFb = ui.readout(o, '螺栓力 Fb'), rFm = ui.readout(o, '被夾件壓力 Fm'), rPs = ui.readout(o, '分離外力 Psep');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const C = P.ratio, j = B.jointLoads(P.Fi, P.Pext, C);
      const kb = C, kc = 1 - C; // 相對剛性
      const db = P.Fi / kb, dc = P.Fi / kc; // 預緊時的伸長/壓縮（相對單位）
      const ox = 60, oy = 260, Fmax = Math.max(P.Fi + C * Math.max(P.Pext, j.Psep), P.Pext, 1) * 1.15;
      const sx = 420 / (db + dc), sy = 220 / Fmax;
      const X = v => ox + v * sx, Y = f => oy - f * sy;
      ui.s('line', { x1: ox, y1: oy, x2: ox + 440, y2: oy, stroke: ui.c('text') }, g);
      ui.s('line', { x1: ox, y1: oy, x2: ox, y2: 20, stroke: ui.c('text') }, g);
      ui.s('text', { x: ox + 440, y: oy + 16, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, '變形 δ');
      ui.s('text', { x: ox - 6, y: 30, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, '力 F');
      // 螺栓線：0→db，被夾件線：db→db+dc
      ui.s('line', { x1: X(0), y1: Y(0), x2: X(db + Fmax / kb * 0.2), y2: Y(P.Fi + Fmax * 0.2), stroke: ui.c('accent'), 'stroke-width': 2.5 }, g);
      ui.s('line', { x1: X(db - (Fmax - P.Fi) / kc * 0.3), y1: Y(P.Fi + (Fmax - P.Fi) * 0.3), x2: X(db + dc), y2: Y(0), stroke: ui.c('accent3'), 'stroke-width': 2.5 }, g);
      ui.s('text', { x: X(db * 0.4) - 8, y: Y(P.Fi * 0.4) - 8, 'font-size': 12, fill: ui.c('accent'), 'text-anchor': 'end' }, g, '螺栓 kb');
      ui.s('text', { x: X(db + dc * 0.6) + 8, y: Y(P.Fi * 0.4), 'font-size': 12, fill: ui.c('accent3') }, g, '被夾件 kc');
      ui.s('circle', { cx: X(db), cy: Y(P.Fi), r: 4, fill: ui.c('text') }, g);
      ui.s('text', { x: X(db) + 6, y: Y(P.Fi) - 6, 'font-size': 11 }, g, 'Fi');
      // 外力作用後
      const dd = j.separated ? (P.Pext - P.Fi) / kb : C * P.Pext / kb;
      const xb = db + dd;
      ui.s('line', { x1: X(xb), y1: Y(j.Fb), x2: X(xb), y2: Y(j.Fm), stroke: ui.c('warn'), 'stroke-width': 3 }, g);
      ui.s('text', { x: X(xb) + 8, y: (Y(j.Fb) + Y(j.Fm)) / 2 + 4, 'font-size': 12, fill: ui.c('warn') }, g, 'P = ' + P.Pext.toFixed(1) + ' kN');
      ui.s('circle', { cx: X(xb), cy: Y(j.Fb), r: 4, fill: ui.c('accent') }, g);
      ui.s('circle', { cx: X(xb), cy: Y(j.Fm), r: 4, fill: ui.c('accent3') }, g);
      // 右側示意：螺栓與夾件
      const rx = 590, top = 60;
      const gap = j.separated ? 10 : 0;
      ui.s('rect', { x: rx - 50, y: top + 20, width: 100, height: 60, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: rx - 50, y: top + 80 + gap, width: 100, height: 60, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: rx - 8, y: top, width: 16, height: 170 + gap, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: rx - 22, y: top, width: 44, height: 20, fill: ui.c('metaldark') }, g);
      ui.s('rect', { x: rx - 22, y: top + 140 + gap, width: 44, height: 16, fill: ui.c('metaldark') }, g);
      ui.arrow(g, rx + 70, top + 50, rx + 70, top + 10, ui.c('warn'), 2); ui.arrow(g, rx + 70, top + 110 + gap, rx + 70, top + 160 + gap, ui.c('warn'), 2);
      ui.s('text', { x: rx, y: top + 200 + gap, 'text-anchor': 'middle', 'font-size': 12, fill: j.separated ? ui.c('warn') : ui.c('muted') }, g, j.separated ? '接合面分離！' : '接合面仍壓緊');
      rFb.set(j.Fb.toFixed(2) + ' kN'); rFm.set(j.Fm.toFixed(2) + ' kN'); rPs.set(j.Psep.toFixed(2) + ' kN');
      w.set(j.separated ? '外力超過 Fi/(1−C)：被夾件壓力歸零，螺栓承受全部外力並開始疲勞。提高預緊力或增加螺栓數。' : '被夾件仍有壓力：螺栓只分到 ' + (C * 100).toFixed(0) + '% 的外力變化，疲勞負荷小。', !j.separated);
    }
    draw();
  });

  // ---------- 襯套壓入 ----------
  const BMAT = { bronze: { n: '青銅 CuSn8', E: 110000, nu: 0.34 }, steel: { n: '鋼襯套', E: 200000, nu: 0.3 }, pom: { n: 'POM 工程塑膠', E: 2800, nu: 0.35 } };
  const HMAT = { al: { n: '鋁 7075', E: 71700, nu: 0.33 }, steel: { n: '鋼', E: 200000, nu: 0.3 } };
  SDK.registerWidget('bushingFit', function (el) {
    ui.header(el, '襯套壓入後內徑會縮', '襯套以干涉配合壓入座孔後，被壓縮的不只外徑，內徑也會變小。設計時軸與襯套的間隙要用「壓入後」的內徑計算。');
    const svg = ui.svg(el, 760, 280), c = ui.controls(el), o = ui.outputs(el);
    const P = { bm: 'bronze', hm: 'al', id: 12, wall: 2, delta: 0.03, hwall: 6 };
    ui.select(c, { label: '襯套材料', options: Object.keys(BMAT).map(k => [k, BMAT[k].n]), value: 'bronze', onChange: v => { P.bm = v; draw(); } });
    ui.select(c, { label: '座材料', options: Object.keys(HMAT).map(k => [k, HMAT[k].n]), value: 'al', onChange: v => { P.hm = v; draw(); } });
    ui.slider(c, { label: '襯套內徑', min: 6, max: 30, step: 1, value: 12, unit: 'mm', onInput: v => { P.id = v; draw(); } });
    ui.slider(c, { label: '襯套壁厚', min: 1, max: 5, step: 0.5, value: 2, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.wall = v; draw(); } });
    ui.slider(c, { label: '直徑干涉量 δ', min: 0, max: 0.08, step: 0.002, value: 0.03, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.delta = v; draw(); } });
    ui.slider(c, { label: '座壁厚', min: 2, max: 15, step: 0.5, value: 6, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.hwall = v; draw(); } });
    const rP = ui.readout(o, '接觸壓力 p'), rC = ui.readout(o, '內徑縮小'), rR = ui.readout(o, '縮小 / 干涉量');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const a = P.id / 2, b = a + P.wall, cc = b + P.hwall, bm = BMAT[P.bm], hm = HMAT[P.hm];
      const r = SDK.bushing.pressFit({ a, b, c: cc, delta: P.delta, Ei: bm.E, nui: bm.nu, Eo: hm.E, nuo: hm.nu });
      const cx = 160, cy = 140, s = 110 / cc;
      ui.s('circle', { cx, cy, r: cc * s, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      ui.s('circle', { cx, cy, r: b * s, fill: P.bm === 'pom' ? '#e9d8a6' : '#c9a227', stroke: ui.c('metaldark'), opacity: .9 }, g);
      ui.s('circle', { cx, cy, r: a * s, fill: ui.c('panel'), stroke: ui.c('metaldark') }, g);
      for (let k = 0; k < 12; k++) { const t = k / 12 * 2 * Math.PI; ui.arrow(g, cx + (b * s + 14) * Math.cos(t), cy + (b * s + 14) * Math.sin(t), cx + (b * s + 2) * Math.cos(t), cy + (b * s + 2) * Math.sin(t), ui.c('warn'), 1.5); }
      ui.s('text', { x: cx, y: 272, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, '剖面：座（灰）／襯套／內孔');
      // 右：尺寸鏈
      const tx = 340;
      const rows = [['壓入前內徑', P.id.toFixed(3)], ['內徑縮小', '−' + r.idClose.toFixed(4)], ['壓入後內徑', (P.id - r.idClose).toFixed(4)]];
      rows.forEach(([k, v], i) => { ui.s('text', { x: tx, y: 60 + i * 28, 'font-size': 14 }, g, k); ui.s('text', { x: tx + 200, y: 60 + i * 28, 'font-size': 14, 'font-family': 'monospace', 'text-anchor': 'end' }, g, v + ' mm'); });
      ui.s('text', { x: tx, y: 170, 'font-size': 12, fill: ui.c('muted') }, g, '做法：壓入後再鉸孔到尺寸，或把內徑先做大縮小量。');
      ui.s('text', { x: tx, y: 192, 'font-size': 12, fill: ui.c('muted') }, g, '公式：Lamé 厚壁圓筒（Shigley 式 3-56）。');
      rP.set(r.p.toFixed(1) + ' MPa'); rC.set((r.idClose * 1000).toFixed(1) + ' µm'); rR.set(P.delta > 0 ? (r.idClose / P.delta * 100).toFixed(0) + ' %' : '—');
      const yieldLim = { bronze: 200, steel: 350, pom: 60 }[P.bm];
      w.set(r.p > 0.5 * yieldLim ? '接觸壓力偏高（超過襯套材料降伏強度一半）：襯套可能塑性變形，請減少干涉量。' : '內徑縮小 ' + (r.idClose * 1000).toFixed(1) + ' µm：軸配合間隙要扣掉這個量。', r.p <= 0.5 * yieldLim);
    }
    draw();
  });
})();
