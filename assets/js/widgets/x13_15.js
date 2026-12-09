// 補充互動圖：第 13–15 章
(function () {
  const ui = SDK.ui;
  const chk = (c, label, on, cb) => { const b = ui.el('label', { class: 'w-ctl', style: 'flex-direction:row;gap:.4rem;align-items:center' }, c); const x = ui.el('input', { type: 'checkbox' }, b); x.checked = on; ui.el('span', {}, b, label); x.addEventListener('change', () => cb(x.checked)); return x; };

  // ---------- 13：轉動慣量 ----------
  SDK.registerWidget('inertiaDemo', function (el) {
    ui.header(el, '方向盤與轉向柱的轉動慣量', '同樣的手部扭矩，轉動慣量越小，方向盤轉得越快、回饋越直接。質量放在外圈影響最大（I ∝ m r²）。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { m: 1.2, r: 135, col: 0.6, T: 5 };
    ui.slider(c, { label: '方向盤外圈質量', min: 0.3, max: 2, step: 0.05, value: 1.2, unit: 'kg', fmt: v => v.toFixed(2), onInput: v => { P.m = v; } });
    ui.slider(c, { label: '方向盤半徑', min: 100, max: 160, value: 135, unit: 'mm', onInput: v => { P.r = v; } });
    ui.slider(c, { label: '轉向柱質量', min: 0.2, max: 1.5, step: 0.05, value: 0.6, unit: 'kg', fmt: v => v.toFixed(2), onInput: v => { P.col = v; } });
    const rI = ui.readout(o, '總轉動慣量 I'), rA = ui.readout(o, '5 N·m 下角加速度'), rT = ui.readout(o, '轉 90° 所需時間');
    const g = ui.s('g', {}, svg); let th = 0, w = 0, dir = 1;
    function draw(dt) {
      ui.clear(g);
      const I = P.m * (P.r / 1000) ** 2 + 0.5 * P.col * 0.011 ** 2 + 0.002, alpha = P.T / I, t90 = Math.sqrt(2 * Math.PI / 2 / alpha);
      w += dir * alpha * dt; th += w * dt; if (Math.abs(th) > Math.PI / 2) { th = Math.sign(th) * Math.PI / 2; w = 0; dir = -dir; }
      const cx = 160, cy = 120, R = P.r * 0.65;
      ui.s('circle', { cx, cy, r: R, fill: 'none', stroke: ui.c('text'), 'stroke-width': 4 + P.m * 6 }, g);
      [0, 120, 240].forEach(k => { const a = th + k * Math.PI / 180 - Math.PI / 2; ui.s('line', { x1: cx, y1: cy, x2: cx + R * Math.cos(a), y2: cy + R * Math.sin(a), stroke: ui.c('text'), 'stroke-width': 4 }, g); });
      ui.s('text', { x: 360, y: 60, 'font-size': 13 }, g, 'I = m_w r² + ½ m_c r_c² + I_其他');
      ui.s('text', { x: 360, y: 90, 'font-size': 12, fill: ui.c('muted') }, g, '外圈質量貢獻：' + Math.round(P.m * (P.r / 1000) ** 2 / I * 100) + '%');
      rI.set((I * 1e4).toFixed(1) + ' kg·cm²'); rA.set(alpha.toFixed(0) + ' rad/s²'); rT.set((t90 * 1000).toFixed(0) + ' ms');
    }
    ui.loop(el, (t, dt) => draw(dt));
    draw(0);
  });

  // ---------- 13：材料比較 ----------
  SDK.registerWidget('materialCompare', function (el) {
    ui.header(el, '兩種材料並排比較', '選兩種材料，看密度、強度、剛性與比強度的長條比較。');
    const svg = ui.svg(el, 760, 230), c = ui.controls(el);
    const M = SDK.materials, opts = M.DATA.map(m => [m.id, m.n]);
    const P = { a: 'al7075', b: '4130' };
    ui.select(c, { label: '材料 A', options: opts, value: 'al7075', onChange: v => { P.a = v; draw(); } });
    ui.select(c, { label: '材料 B', options: opts, value: '4130', onChange: v => { P.b = v; draw(); } });
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const A = M.get(P.a), B = M.get(P.b);
      const rows = [['密度 ρ [g/cm³]', m => m.rho], ['降伏強度 σy [MPa]', m => m.sy], ['彈性模數 E [GPa]', m => m.E], ['比強度 σy/ρ', m => m.sy / m.rho], ['比剛性 E/ρ', m => m.E / m.rho]];
      rows.forEach(([n, f], i) => {
        const y = 30 + i * 40, va = f(A), vb = f(B), mx = Math.max(va, vb), W = 240;
        ui.s('text', { x: 20, y: y + 16, 'font-size': 12 }, g, n);
        ui.s('rect', { x: 180, y, width: va / mx * W, height: 14, fill: ui.c('accent') }, g);
        ui.s('rect', { x: 180, y: y + 16, width: vb / mx * W, height: 14, fill: ui.c('accent2') }, g);
        ui.s('text', { x: 186 + va / mx * W, y: y + 12, 'font-size': 11 }, g, va.toFixed(va < 10 ? 2 : 0));
        ui.s('text', { x: 186 + vb / mx * W, y: y + 28, 'font-size': 11 }, g, vb.toFixed(vb < 10 ? 2 : 0));
      });
      ui.s('text', { x: 520, y: 40, 'font-size': 13, fill: ui.c('accent') }, g, '■ ' + A.n);
      ui.s('text', { x: 520, y: 64, 'font-size': 13, fill: ui.c('accent2') }, g, '■ ' + B.n);
      ui.s('text', { x: 520, y: 100, 'font-size': 12 }, g, '同強度拉桿質量比 A/B：×' + M.relativeMass(A, B, 'tension').toFixed(2));
      ui.s('text', { x: 520, y: 122, 'font-size': 12 }, g, '同剛性彎曲樑質量比 A/B：×' + M.relativeMass(A, B, 'beamStiffness').toFixed(2));
    }
    draw();
  });

  // ---------- 13：空心軸 ----------
  SDK.registerWidget('hollowShaft', function (el) {
    ui.header(el, '挖空軸心：重量掉得快、強度掉得慢', '外徑固定，拉大內徑，看抗扭強度與質量的百分比。曲線分開得越大，挖空越划算。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { D: 20, k: 0.6 };
    ui.slider(c, { label: '外徑 D', min: 10, max: 40, value: 20, unit: 'mm', onInput: v => { P.D = v; draw(); } });
    ui.slider(c, { label: '內外徑比 d/D', min: 0, max: 0.9, step: 0.01, value: 0.6, fmt: v => v.toFixed(2), onInput: v => { P.k = v; draw(); } });
    const rS = ui.readout(o, '抗扭強度（相對實心）'), rM = ui.readout(o, '質量（相對實心）'), rW = ui.readout(o, '壁厚');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const str = k => 1 - k ** 4, mass = k => 1 - k ** 2;
      const cx = 110, cy = 120, R = 80;
      ui.s('circle', { cx, cy, r: R, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      ui.s('circle', { cx, cy, r: R * P.k, fill: ui.c('panel2'), stroke: ui.c('metaldark') }, g);
      const ox = 260, oy = 210, W = 460, H = 170, X = k => ox + k / 0.9 * W, Y = v => oy - v * H;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      ui.s('path', { d: ui.path(Array.from({ length: 91 }, (_, i) => [X(i / 100), Y(str(i / 100))])), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2.5 }, g);
      ui.s('path', { d: ui.path(Array.from({ length: 91 }, (_, i) => [X(i / 100), Y(mass(i / 100))])), fill: 'none', stroke: ui.c('warn'), 'stroke-width': 2.5 }, g);
      ui.s('line', { x1: X(P.k), y1: oy, x2: X(P.k), y2: oy - H, stroke: ui.c('text'), 'stroke-dasharray': '4 3' }, g);
      ui.s('text', { x: ox + 8, y: Y(1) + 14, 'font-size': 12, fill: ui.c('accent') }, g, '抗扭強度 1 − (d/D)⁴');
      ui.s('text', { x: ox + 8, y: Y(1) + 32, 'font-size': 12, fill: ui.c('warn') }, g, '質量 1 − (d/D)²');
      ui.s('text', { x: ox + W, y: oy + 16, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, 'd/D →');
      rS.set(Math.round(str(P.k) * 100) + '%'); rM.set(Math.round(mass(P.k) * 100) + '%'); rW.set((P.D * (1 - P.k) / 2).toFixed(2) + ' mm');
    }
    draw();
  });

  // ---------- 13：FDM 方向性 ----------
  SDK.registerWidget('amOrientation', function (el) {
    ui.header(el, '為什麼 FS 禁止 FDM 做轉向件', 'FDM 一層一層堆疊，層與層之間只靠熔接，沿層方向拉很強、垂直層方向拉很弱。旋轉負載方向看強度變化（數值為典型趨勢）。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { a: 90, proc: 'fdm' };
    ui.buttons(c, { options: [['fdm', 'FDM 列印'], ['slm', '金屬 SLM（已驗證）'], ['cnc', 'CNC 棒料']], value: 'fdm', onChange: v => { P.proc = v; draw(); } });
    ui.slider(c, { label: '負載與層面的夾角', min: 0, max: 90, value: 90, unit: '°', onInput: v => { P.a = v; draw(); } });
    const rS = ui.readout(o, '相對強度'); const w = ui.warn(el); const g = ui.s('g', {}, svg);
    const ratio = { fdm: 0.35, slm: 0.92, cnc: 1 };
    function draw() {
      ui.clear(g);
      const r = ratio[P.proc], s = 1 - (1 - r) * Math.sin(P.a * Math.PI / 180) ** 2;
      const cx = 170, cy = 120;
      for (let k = 0; k < 10; k++) ui.s('rect', { x: cx - 90, y: cy - 75 + k * 15, width: 180, height: P.proc === 'cnc' ? 15 : 13, fill: ui.c(P.proc === 'cnc' ? 'metal2' : 'accent2'), opacity: P.proc === 'cnc' ? 1 : .5 + (k % 2) * .2 }, g);
      const a = -P.a * Math.PI / 180;
      ui.arrow(g, cx + 40 * Math.cos(a), cy + 40 * Math.sin(a), cx + 120 * Math.cos(a), cy + 120 * Math.sin(a), ui.c('warn'), 3);
      ui.arrow(g, cx - 40 * Math.cos(a), cy - 40 * Math.sin(a), cx - 120 * Math.cos(a), cy - 120 * Math.sin(a), ui.c('warn'), 3);
      ui.s('rect', { x: 400, y: 100, width: 300, height: 30, fill: 'none', stroke: ui.c('line') }, g);
      ui.s('rect', { x: 400, y: 100, width: 300 * s, height: 30, fill: s < 0.6 ? ui.c('warn') : ui.c('accent3') }, g);
      ui.s('text', { x: 400, y: 90, 'font-size': 12 }, g, '強度（相對沿層方向）');
      rS.set(Math.round(s * 100) + '%');
      w.set(P.proc === 'fdm' ? 'FS T 3.4.4：轉向、煞車、懸吊不得用會產生非等向強度的積層製造（如一般 FDM）。' : P.proc === 'slm' ? '金屬 SLM 需證明各方向強度等效（試片同機台同參數）才可使用。' : '切削件為等向材料，無方向性問題。', P.proc !== 'fdm');
    }
    draw();
  });

  // ---------- 13：熱膨脹配合 ----------
  SDK.registerWidget('thermalFit', function (el) {
    ui.header(el, '鋁座孔 + 鋼軸承：溫度升高配合變鬆', '鋁的線膨脹約是鋼的兩倍，溫度上升時座孔長大得比軸承外環多。冷態設計的過渡配合，熱態可能變間隙，外環開始滑轉。');
    const svg = ui.svg(el, 760, 220), c = ui.controls(el), o = ui.outputs(el);
    const P = { D: 35, dT: 40, fit0: -0.008 };
    ui.slider(c, { label: '軸承外徑 D', min: 16, max: 72, value: 35, unit: 'mm', onInput: v => { P.D = v; draw(); } });
    ui.slider(c, { label: '溫升 ΔT', min: 0, max: 80, value: 40, unit: 'K', onInput: v => { P.dT = v; draw(); } });
    ui.slider(c, { label: '冷態配合（負＝干涉）', min: -0.03, max: 0.02, step: 0.001, value: -0.008, unit: 'mm', fmt: v => v.toFixed(3), onInput: v => { P.fit0 = v; draw(); } });
    const rG = ui.readout(o, '座孔多長大'), rH = ui.readout(o, '熱態配合');
    const w = ui.warn(el); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const grow = SDK.fits.thermalFitChange(P.D, 23e-6, 12e-6, P.dT), hot = P.fit0 + grow;
      const X = v => 380 + v / 0.05 * 300;
      ui.s('line', { x1: 80, y1: 110, x2: 680, y2: 110, stroke: ui.c('line') }, g);
      ui.s('line', { x1: X(0), y1: 70, x2: X(0), y2: 150, stroke: ui.c('text'), 'stroke-width': 2 }, g);
      ui.s('text', { x: X(0), y: 64, 'text-anchor': 'middle', 'font-size': 11 }, g, '0');
      ui.s('text', { x: X(-0.04), y: 64, 'font-size': 11, fill: ui.c('muted') }, g, '← 干涉（緊）');
      ui.s('text', { x: X(0.02), y: 64, 'font-size': 11, fill: ui.c('muted') }, g, '間隙（鬆）→');
      ui.s('circle', { cx: X(P.fit0), cy: 110, r: 8, fill: ui.c('accent') }, g);
      ui.s('circle', { cx: X(hot), cy: 110, r: 8, fill: hot > 0 ? ui.c('warn') : ui.c('accent3') }, g);
      ui.arrow(g, X(P.fit0), 130, X(hot), 130, ui.c('warn'), 2);
      ui.s('text', { x: X(P.fit0), y: 175, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('accent') }, g, '冷態');
      ui.s('text', { x: X(hot), y: 195, 'text-anchor': 'middle', 'font-size': 11, fill: hot > 0 ? ui.c('warn') : ui.c('accent3') }, g, '熱態');
      rG.set((grow * 1000).toFixed(1) + ' µm'); rH.set((hot > 0 ? '+' : '') + (hot * 1000).toFixed(1) + ' µm' + (hot > 0 ? '（間隙）' : '（干涉）'));
      w.set(hot > 0 ? '熱態變成間隙：外環可能在座孔內滑轉、磨出間隙。考慮鋼襯套、較緊配合或外環止轉。' : '熱態仍有干涉，外環不會滑轉。', hot <= 0);
    }
    draw();
  });

  // ---------- 14：製程能力 ----------
  SDK.registerWidget('capabilityChart', function (el) {
    ui.header(el, '同一張圖做 100 件：分布 vs 公差', '每件尺寸都不同，呈常態分布。σ 越小、越置中，超出公差的件越少。Cpk ≥ 1.33 是常見要求。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { mu: 5, sigma: 4 };
    ui.slider(c, { label: '平均值偏移 μ', min: -15, max: 15, value: 5, unit: 'µm', onInput: v => { P.mu = v; draw(); } });
    ui.slider(c, { label: '製程標準差 σ', min: 1, max: 10, step: 0.5, value: 4, unit: 'µm', fmt: v => v.toFixed(1), onInput: v => { P.sigma = v; draw(); } });
    const rC = ui.readout(o, 'Cp / Cpk'), rB = ui.readout(o, '預估不良率');
    const g = ui.s('g', {}, svg);
    const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
    const cdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
    function draw() {
      ui.clear(g);
      const lsl = -10.5, usl = 10.5, cap = SDK.fits.capability({ mu: P.mu, sigma: P.sigma, lsl, usl });
      const X = v => 380 + v * 10, oy = 200;
      const pdf = x => Math.exp(-0.5 * ((x - P.mu) / P.sigma) ** 2);
      const pts = Array.from({ length: 121 }, (_, i) => { const x = -30 + i * 0.5; return [X(x), oy - pdf(x) * 150]; });
      ui.s('path', { d: ui.path([[X(-30), oy], ...pts, [X(30), oy]]) + 'Z', fill: ui.c('accent'), opacity: .25, stroke: ui.c('accent') }, g);
      [lsl, usl].forEach((v, i) => { ui.s('line', { x1: X(v), y1: 40, x2: X(v), y2: oy, stroke: ui.c('warn'), 'stroke-width': 2 }, g); ui.s('text', { x: X(v), y: 34, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('warn') }, g, i ? 'USL +10.5' : 'LSL −10.5'); });
      ui.s('line', { x1: 60, y1: oy, x2: 700, y2: oy, stroke: ui.c('line') }, g);
      ui.s('text', { x: 380, y: 225, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, '偏離公稱尺寸 [µm]（例：Ø20 H7 以中值為 0，公差 ±10.5）');
      const bad = cdf((lsl - P.mu) / P.sigma) + 1 - cdf((usl - P.mu) / P.sigma);
      rC.set(cap.cp.toFixed(2) + ' / ' + cap.cpk.toFixed(2)); rB.set((bad * 100).toFixed(bad < 0.001 ? 4 : 2) + ' %');
    }
    draw();
  });

  // ---------- 14：游標卡尺讀法 ----------
  SDK.registerWidget('caliperRead', function (el) {
    ui.header(el, '游標卡尺怎麼讀（0.02 mm）', '主尺讀到游標「0」左邊的整數 mm，再找游標上與主尺對齊的那一條，乘以 0.02 加上去。拖動滑桿讀讀看。');
    const svg = ui.svg(el, 760, 200), c = ui.controls(el), o = ui.outputs(el);
    const P = { v: 12.34, show: false };
    ui.slider(c, { label: '量測值（拖動）', min: 0, max: 30, step: 0.02, value: 12.34, fmt: () => '？', onInput: v => { P.v = v; P.show = false; draw(); } });
    ui.button(c, '顯示答案', () => { P.show = true; draw(); });
    const rA = ui.readout(o, '答案'); const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const k = 20, x0 = 60 - Math.max(0, P.v - 18) * k, y = 90;
      ui.s('rect', { x: 20, y: y - 50, width: 720, height: 50, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      for (let mm = 0; mm <= 40; mm++) { const x = x0 + mm * k; if (x < 20 || x > 740) continue; const L = mm % 10 === 0 ? 22 : mm % 5 === 0 ? 16 : 10; ui.s('line', { x1: x, y1: y, x2: x, y2: y - L, stroke: ui.c('text') }, g); if (mm % 10 === 0) ui.s('text', { x, y: y - 26, 'text-anchor': 'middle', 'font-size': 11 }, g, mm / 10 * 1); }
      const vx = x0 + P.v * k;
      ui.s('rect', { x: vx - 4, y, width: 49 * k + 8, height: 50, fill: ui.c('accent'), opacity: .25, stroke: ui.c('accent') }, g);
      for (let i = 0; i <= 50; i++) { const x = vx + i * 49 / 50 * k; if (x > 740) break; const L = i % 5 === 0 ? 16 : 9; ui.s('line', { x1: x, y1: y, x2: x, y2: y + L, stroke: ui.c('accent'), 'stroke-width': 1 }, g); if (i % 10 === 0) ui.s('text', { x, y: y + 30, 'text-anchor': 'middle', 'font-size': 10, fill: ui.c('accent') }, g, i / 10 * 0.2 === 0 ? '0' : (i / 50).toFixed(1)); }
      ui.s('text', { x: 24, y: 175, 'font-size': 11, fill: ui.c('muted') }, g, '主尺單位 cm（每格 1 mm），游標 50 格對主尺 49 mm → 每格差 0.02 mm。畫面放大 ×20。');
      rA.set(P.show ? P.v.toFixed(2) + ' mm' : '先自己讀，再按「顯示答案」');
    }
    draw();
  });

  // ---------- 14：串聯剛性 ----------
  const SPR = [['轉向柱扭轉', 40], ['萬向接頭', 120], ['柱支架', 60], ['齒輪嚙合', 200], ['齒條殼固定', 80]];
  SDK.registerWidget('steerStiffness', function (el) {
    ui.header(el, '轉向剛性是串聯彈簧', '從方向盤到車輪，每個零件都是一根扭轉彈簧，總剛性 1/k = Σ 1/kᵢ，由最軟的那個決定。拉動各項剛性（N·m/°）看總剛性與變形。');
    const svg = ui.svg(el, 760, 200), c = ui.controls(el), o = ui.outputs(el);
    const ks = SPR.map(s => s[1]); const P = { T: 30 };
    SPR.forEach(([n, v], i) => ui.slider(c, { label: n, min: 10, max: 300, step: 5, value: v, unit: 'N·m/°', onInput: x => { ks[i] = x; draw(); } }));
    ui.slider(c, { label: '駕駛扭矩 T', min: 5, max: 60, value: 30, unit: 'N·m', onInput: v => { P.T = v; draw(); } });
    const rK = ui.readout(o, '總剛性'), rA = ui.readout(o, '方向盤轉角（變形）');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const k = SDK.steer.seriesStiffness(ks), weakest = ks.indexOf(Math.min(...ks));
      let x = 30;
      ks.forEach((kk, i) => {
        const L = 120, coils = 6, amp = 8 + 400 / kk;
        const pts = [[x, 80]]; for (let j = 1; j < coils * 2; j++) pts.push([x + j * L / (coils * 2), 80 + (j % 2 ? -amp : amp)]); pts.push([x + L, 80]);
        ui.s('path', { d: ui.path(pts), fill: 'none', stroke: i === weakest ? ui.c('warn') : ui.c('accent'), 'stroke-width': 2.5 }, g);
        ui.s('text', { x: x + L / 2, y: 140, 'text-anchor': 'middle', 'font-size': 11, fill: i === weakest ? ui.c('warn') : ui.c('muted') }, g, SPR[i][0]);
        ui.s('text', { x: x + L / 2, y: 156, 'text-anchor': 'middle', 'font-size': 11 }, g, (P.T / kk).toFixed(2) + '°');
        x += L + 20;
      });
      ui.s('text', { x: 30, y: 190, 'font-size': 11, fill: ui.c('muted') }, g, '紅色＝最軟的一環（先改它最有效）；數字為各段分到的轉角。剛性值為示意。');
      rK.set(k.toFixed(1) + ' N·m/°'); rA.set((P.T / k).toFixed(2) + '°');
    }
    draw();
  });

  // ---------- 14：技術檢查清單 ----------
  const TECH = [['T 2.8.2', '方向盤機械式直接驅動前輪'], ['T 2.8.3', '限位在齒條上，輪胎不碰其他零件'], ['T 2.8.4', '自由間隙 ≤ 7°，無過大變形'], ['T 2.8.5', '快拆戴手套可操作'], ['T 2.8.6', '方向盤距前環 ≤ 250 mm'], ['T 2.8.8', '方向盤頂端不高於前環'], ['T 2.8.9', '齒條機械固定於主結構'], ['T 2.8.10', '所有接合機械式且可目視'], ['T 10', '螺栓 8.8 以上、正鎖緊、外露 2 牙']];
  SDK.registerWidget('techChecklist', function (el) {
    ui.header(el, '技術檢查轉向項目：自我檢查清單', '在車上逐項確認後打勾。進度環會跟著更新（勾選只存在這個頁面，重新整理會清空）。');
    const svg = ui.svg(el, 760, 160), c = ui.controls(el);
    const st = TECH.map(() => false);
    TECH.forEach(([r, t], i) => chk(c, r + '：' + t, false, v => { st[i] = v; draw(); }));
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const n = st.filter(Boolean).length, f = n / TECH.length, R = 55, cx = 90, cy = 80, a = f * 2 * Math.PI;
      ui.s('circle', { cx, cy, r: R, fill: 'none', stroke: ui.c('line'), 'stroke-width': 14 }, g);
      if (f > 0) ui.s('path', { d: f >= 1 ? `M${cx},${cy - R} A${R},${R} 0 1 1 ${cx - 0.01},${cy - R}` : `M${cx},${cy - R} A${R},${R} 0 ${a > Math.PI ? 1 : 0} 1 ${cx + R * Math.sin(a)},${cy - R * Math.cos(a)}`, fill: 'none', stroke: f >= 1 ? ui.c('accent3') : ui.c('accent'), 'stroke-width': 14 }, g);
      ui.s('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, g, n + '/' + TECH.length);
      TECH.forEach(([r], i) => ui.s('rect', { x: 200 + i * 58, y: 60, width: 50, height: 40, rx: 6, fill: st[i] ? ui.c('accent3') : ui.c('panel'), stroke: ui.c('metaldark') }, g));
      TECH.forEach(([r], i) => ui.s('text', { x: 225 + i * 58, y: 85, 'text-anchor': 'middle', 'font-size': 9 }, g, r.replace('T ', '')));
      ui.s('text', { x: 200, y: 130, 'font-size': 13 }, g, f >= 1 ? '全部完成，可以排隊技術檢查。' : '尚有 ' + (TECH.length - n) + ' 項未確認。');
    }
    draw();
  });

  // ---------- 14：組裝順序 ----------
  const ASM = [['殼體就位', 'housing'], ['壓入下軸承（壓外環）', 'b1'], ['裝入小齒輪軸', 'shaft'], ['裝上軸承＋墊片調預壓', 'b2'], ['裝齒條、調壓塊墊片量背隙', 'rack'], ['鎖上蓋、扭力扳手、畫防鬆線', 'cover'], ['綁保險絲、量自由間隙', 'wire']];
  SDK.registerWidget('assemblySeq', function (el) {
    ui.header(el, '齒輪箱組裝順序', '按「下一步」逐步組裝，注意每一步的重點；順序錯了（例如先裝齒條再調預壓）就得拆掉重來。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el); const desc = ui.el('p', {}, el);
    const P = { i: 0 };
    ui.button(c, '← 上一步', () => { P.i = Math.max(0, P.i - 1); draw(); });
    ui.button(c, '下一步 →', () => { P.i = Math.min(ASM.length - 1, P.i + 1); draw(); });
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const has = k => ASM.findIndex(a => a[1] === k) <= P.i, cur = ASM[P.i][1];
      const hl = k => cur === k ? { stroke: ui.c('warn'), 'stroke-width': 3 } : { stroke: ui.c('metaldark'), 'stroke-width': 1 };
      if (has('housing')) ui.s('rect', Object.assign({ x: 200, y: 40, width: 200, height: 170, fill: ui.c('metal'), opacity: .6 }, hl('housing')), g);
      if (has('b1')) ui.s('rect', Object.assign({ x: 270, y: 170, width: 60, height: 22, fill: ui.c('accent2') }, hl('b1')), g);
      if (has('shaft')) ui.s('rect', Object.assign({ x: 290, y: 10, width: 20, height: 190, fill: ui.c('metal2') }, hl('shaft')), g);
      if (has('b2')) { ui.s('rect', Object.assign({ x: 270, y: 60, width: 60, height: 22, fill: ui.c('accent2') }, hl('b2')), g); ui.s('rect', { x: 270, y: 54, width: 60, height: 5, fill: ui.c('warn') }, g); }
      if (has('rack')) ui.s('rect', Object.assign({ x: 120, y: 120, width: 360, height: 24, fill: ui.c('accent'), opacity: .7 }, hl('rack')), g);
      if (has('cover')) { ui.s('rect', Object.assign({ x: 200, y: 30, width: 200, height: 12, fill: ui.c('metaldark') }, hl('cover')), g); ui.s('line', { x1: 220, y1: 30, x2: 232, y2: 42, stroke: ui.c('warn'), 'stroke-width': 3 }, g); }
      if (has('wire')) ui.s('path', { d: 'M 214 36 C 250 0, 350 0, 386 36', fill: 'none', stroke: ui.c('accent3'), 'stroke-width': 2, 'stroke-dasharray': '3 2' }, g);
      ASM.forEach(([n], k) => ui.s('text', { x: 450, y: 40 + k * 26, 'font-size': 12, fill: k === P.i ? ui.c('warn') : k < P.i ? ui.c('text') : ui.c('muted') }, g, (k < P.i ? '✓ ' : k === P.i ? '▶ ' : '  ') + (k + 1) + '. ' + n));
      desc.textContent = '步驟 ' + (P.i + 1) + '：' + ASM[P.i][0];
    }
    draw();
  });

  // ---------- 15：公式計算器 ----------
  const F = {
    pitch: ['節圓直徑 d = m z', [['m', '模數 m [mm]', 1.5], ['z', '齒數 z', 14]], v => v.m * v.z, 'mm'],
    rack: ['齒條行程 s = π m z θ/360', [['m', '模數 m', 1.5], ['z', '齒數 z', 14], ['th', '方向盤轉角 θ [°]', 90]], v => SDK.steer.rackTravel(v.m, v.z, v.th), 'mm'],
    torsion: ['扭轉應力 τ = 16T/(πd³)', [['T', '扭矩 T [N·m]', 60], ['d', '直徑 d [mm]', 16]], v => SDK.shaft.torsionStress(v.T * 1000, v.d), 'MPa'],
    torque: ['鎖緊扭矩 T = K F d', [['K', 'K', 0.2], ['F', '預緊力 F [kN]', 16], ['d', '直徑 d [mm]', 8]], v => SDK.bolt.torqueFromPreload(v.F * 1000, v.d, v.K), 'N·m'],
    l10: ['軸承壽命 L10 = (C/P)³', [['C', 'C [kN]', 9.95], ['P', 'P [kN]', 1.5]], v => SDK.bearing.l10Revs(v.C, v.P) / 1e6, '百萬轉'],
    play: ['背隙 → 方向盤角度', [['j', '背隙 j [mm]', 0.08], ['d', '節圓 d [mm]', 21]], v => SDK.steer.freePlayDeg(v.j, v.d), '°'],
  };
  SDK.registerWidget('formulaCalc', function (el) {
    ui.header(el, '公式計算器', '選一條公式、輸入數值，結果即時更新（呼叫網站同一套計算函式）。');
    const svg = ui.svg(el, 760, 120), c = ui.controls(el), box = ui.el('div', { class: 'w-controls' }, el), o = ui.outputs(el);
    const P = { k: 'rack', v: {} };
    ui.select(c, { label: '公式', options: Object.keys(F).map(k => [k, F[k][0]]), value: 'rack', onChange: v => { P.k = v; build(); } });
    const rR = ui.readout(o, '結果'); const g = ui.s('g', {}, svg);
    function build() { ui.clear(box); P.v = {}; F[P.k][1].forEach(([k, l, d]) => { P.v[k] = d; ui.number(box, { label: l, value: d, step: 'any', onInput: x => { P.v[k] = x; draw(); } }); }); draw(); }
    function draw() {
      ui.clear(g);
      let res; try { res = F[P.k][2](P.v); } catch (e) { res = NaN; }
      ui.s('text', { x: 20, y: 50, 'font-size': 20 }, g, F[P.k][0]);
      ui.s('text', { x: 20, y: 95, 'font-size': 26, 'font-weight': 700, fill: ui.c('accent') }, g, isFinite(res) ? '= ' + (+res.toPrecision(4)) + ' ' + F[P.k][3] : '請輸入正值');
      rR.set(isFinite(res) ? (+res.toPrecision(4)) + ' ' + F[P.k][3] : '—');
    }
    build();
  });

  // ---------- 15：標準地圖 ----------
  const STD = [['ISO 21771 / 6336', '齒輪', 470, 120], ['ISO 281', '軸承', 300, 70], ['ISO 286', '配合', 300, 170], ['ISO 1101', '幾何公差', 160, 150], ['ISO 898-1 / 4762', '螺栓', 620, 70], ['ISO 7089 / DIN 988', '墊圈墊片', 620, 170], ['DIN 471/472', '扣環', 160, 60], ['VDI 2230', '螺栓計算', 470, 40]];
  SDK.registerWidget('standardsMap', function (el) {
    ui.header(el, '標準地圖：每個零件查哪一本', '點選標準名稱，看它管的是轉向系統哪個部分。');
    const svg = ui.svg(el, 760, 220), c = ui.controls(el);
    const P = { i: 0 };
    ui.buttons(c, { options: STD.map((s, i) => [i, s[0]]), value: 0, onChange: v => { P.i = +v; draw(); } });
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      ui.s('rect', { x: 60, y: 110, width: 640, height: 16, rx: 8, fill: ui.c('metal2') }, g);
      ui.s('circle', { cx: 470, cy: 118, r: 34, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      ui.s('rect', { x: 456, y: 20, width: 28, height: 70, fill: ui.c('metal2') }, g);
      STD.forEach(([s, n, x, y], i) => { const on = i === P.i; ui.s('circle', { cx: x, cy: y, r: on ? 26 : 18, fill: on ? ui.c('warn') : ui.c('panel'), stroke: ui.c('metaldark'), opacity: on ? .85 : 1 }, g); ui.s('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': on ? 700 : 400 }, g, n); });
      ui.s('text', { x: 20, y: 210, 'font-size': 13 }, g, STD[P.i][0] + ' → ' + STD[P.i][1]);
    }
    draw();
  });

  // ---------- 15：規則小測驗 ----------
  const Q = [
    ['轉向自由間隙上限是多少？', ['5°', '7°', '10°'], 1, 'T 2.8.4：方向盤處總和 ≤ 7°'],
    ['螺絲膠算不算 FS 的正鎖緊？', ['算', '不算'], 1, 'T 10.2.2：以預緊或黏著為基礎的方式都不算'],
    ['關鍵螺栓最小規格？', ['M3 8.8', 'M4 8.8', 'M5 10.9'], 1, 'T 10.1.2：鋼、至少 M4、8.8 級'],
    ['齒條限位要裝在哪裡？', ['轉向柱', '齒條', '方向盤'], 1, 'T 2.8.3：限位必須在齒條上'],
    ['鎖緊螺帽外至少露出幾牙？', ['1', '2', '3'], 1, 'T 10.2.4：至少 2 個完整牙'],
    ['FDM 列印的轉向支架可以用嗎？', ['可以', '不可以（非等向）'], 1, 'T 3.4.4：禁止非等向強度的積層製造'],
    ['方向盤最多可以在前環後方多遠？', ['150 mm', '250 mm', '350 mm'], 1, 'T 2.8.6：≤ 250 mm'],
  ];
  SDK.registerWidget('rulesQuiz', function (el) {
    ui.header(el, 'FS 轉向規則小測驗', '點選答案，立即看對錯與條文。');
    const svg = ui.svg(el, 760, 120), c = ui.controls(el); const fb = ui.el('p', {}, el);
    const P = { i: 0, score: 0, done: [] };
    const g = ui.s('g', {}, svg);
    function render() {
      ui.clear(c); ui.clear(g);
      const [q, opts, ans, why] = Q[P.i];
      ui.s('text', { x: 20, y: 40, 'font-size': 18, 'font-weight': 700 }, g, (P.i + 1) + ' / ' + Q.length + '　' + q);
      ui.s('rect', { x: 20, y: 70, width: 720, height: 14, rx: 7, fill: ui.c('line') }, g);
      ui.s('rect', { x: 20, y: 70, width: 720 * P.done.length / Q.length, height: 14, rx: 7, fill: ui.c('accent3') }, g);
      ui.s('text', { x: 20, y: 110, 'font-size': 12, fill: ui.c('muted') }, g, '得分 ' + P.score + ' / ' + P.done.length);
      opts.forEach((o, k) => ui.button(c, o, () => { if (!P.done.includes(P.i)) { P.done.push(P.i); if (k === ans) P.score++; } fb.textContent = (k === ans ? '✅ 正確。' : '❌ 正確答案：' + opts[ans] + '。') + why; render(); }));
      ui.button(c, '下一題 →', () => { P.i = (P.i + 1) % Q.length; fb.textContent = ''; render(); });
    }
    render();
  });
})();
