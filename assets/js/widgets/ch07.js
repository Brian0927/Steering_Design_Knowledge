// 第 7 章：ISO 286 公差帶視覺化、IT 等級與加工方式、軸承配合選擇
(function () {
  const { ui } = SDK, F = SDK.fits;
  const HOLES = ['E8', 'F7', 'F8', 'G7', 'H6', 'H7', 'H8', 'H9', 'H11', 'JS7', 'K7', 'M7', 'N7', 'P7'];
  const SHAFTS = ['e8', 'f7', 'g6', 'h5', 'h6', 'h7', 'h9', 'js6', 'k5', 'k6', 'm5', 'm6', 'n6', 'p6', 'r6', 's6'];
  const PRESETS = [
    ['H11/h9 鬆動', 'H11', 'h9', '大間隙、粗配合，不需精密定位的位置'], ['H8/f7 轉動', 'H8', 'f7', '一般轉動配合，有潤滑的軸套'],
    ['H7/g6 滑動', 'H7', 'g6', '精密滑動、可手推入，定位銷孔、導桿'], ['H7/h6 定位間隙', 'H7', 'h6', '可拆的精密定位，間隙最小為 0'],
    ['H7/k6 過渡', 'H7', 'k6', '輕敲裝入，可能間隙或干涉，齒輪、聯軸器'], ['H7/n6 過渡（緊）', 'H7', 'n6', '需壓入，較緊的定位'],
    ['H7/p6 壓入', 'H7', 'p6', '輕壓入干涉，傳遞小扭矩、襯套'], ['H7/s6 熱套', 'H7', 's6', '中壓入/熱套，傳遞扭矩'],
  ];

  SDK.registerWidget('fitVisualizer', function (el) {
    ui.header(el, '公差帶視覺化（ISO 286）', '輸入公稱尺寸與孔、軸代號，看公差帶相對於「零線」（公稱尺寸）的位置，以及最大/最小間隙。所有數值由 ISO 286-2 表格計算。');
    const pre = ui.el('div', { class: 'w-btns' }, el);
    const svg = ui.svg(el, 760, 330), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { D: 20, h: 'H7', s: 'g6' };
    const sD = ui.number(c, { label: '公稱尺寸 D', unit: 'mm', value: 20, min: 1, max: 500, step: 1, onInput: v => { P.D = v; draw(); } });
    const sH = ui.select(c, { label: '孔公差', options: HOLES.map(x => [x, x]), value: 'H7', onChange: v => { P.h = v; draw(); } });
    const sS = ui.select(c, { label: '軸公差', options: SHAFTS.map(x => [x, x]), value: 'g6', onChange: v => { P.s = v; draw(); } });
    PRESETS.filter(p => SHAFTS.includes(p[2])).forEach(([n, h, s]) => ui.button(pre, n, () => { P.h = h; P.s = s; sH.set(h); sS.set(s); draw(); }));
    const rH = ui.readout(o, '孔 上/下偏差'), rS = ui.readout(o, '軸 上/下偏差'), rHL = ui.readout(o, '孔 最大/最小尺寸'), rSL = ui.readout(o, '軸 最大/最小尺寸'), rC = ui.readout(o, '最大/最小間隙'), rT = ui.readout(o, '配合種類');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      let h, s, f;
      try { h = F.deviation(P.D, P.h); s = F.deviation(P.D, P.s); f = F.fit(P.D, P.h, P.s); }
      catch (e) { warn.set('⚠ ' + e.message); [rH, rS, rHL, rSL, rC, rT].forEach(r => r.set('—')); return; }
      const all = [h.upper, h.lower, s.upper, s.lower, 0];
      const mx = Math.max(...all), mn = Math.min(...all), span = Math.max(20, mx - mn) * 1.3;
      const zeroY = 40 + (mx + span * 0.12) / span * 240;
      const Y = v => zeroY - v / span * 240;
      // 零線
      ui.s('line', { x1: 40, y1: zeroY, x2: 720, y2: zeroY, stroke: ui.c('text'), 'stroke-width': 2 }, g);
      ui.s('text', { x: 44, y: zeroY - 6, 'font-size': 12 }, g, '零線（公稱 Ø' + P.D + '）');
      // 公差帶
      const band = (x, d, col, name) => {
        ui.s('rect', { x, y: Y(d.upper), width: 120, height: Math.max(2, Y(d.lower) - Y(d.upper)), fill: col, opacity: .75, rx: 3 }, g);
        ui.s('text', { x: x + 60, y: Y(d.upper) - 8, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: col }, g, name);
        ui.s('text', { x: x + 126, y: Y(d.upper) + 4, 'font-size': 12 }, g, (d.upper > 0 ? '+' : '') + d.upper + ' µm');
        ui.s('text', { x: x + 126, y: Y(d.lower) + 4, 'font-size': 12 }, g, (d.lower > 0 ? '+' : '') + d.lower + ' µm');
      };
      band(200, h, ui.c('accent'), '孔 ' + P.h);
      band(440, s, ui.c('accent2'), '軸 ' + P.s);
      // 間隙箭頭
      const xA = 660;
      const col = f.type === 'clearance' ? ui.c('ok') : f.type === 'interference' ? ui.c('warn') : ui.c('accent4');
      ui.s('line', { x1: 330, y1: Y(h.upper), x2: 680, y2: Y(h.upper), stroke: ui.c('accent'), 'stroke-dasharray': '3 3' }, g);
      ui.s('line', { x1: 330, y1: Y(h.lower), x2: 680, y2: Y(h.lower), stroke: ui.c('accent'), 'stroke-dasharray': '3 3' }, g);
      ui.s('line', { x1: 570, y1: Y(s.upper), x2: 700, y2: Y(s.upper), stroke: ui.c('accent2'), 'stroke-dasharray': '3 3' }, g);
      ui.s('line', { x1: 570, y1: Y(s.lower), x2: 700, y2: Y(s.lower), stroke: ui.c('accent2'), 'stroke-dasharray': '3 3' }, g);
      ui.s('line', { x1: xA, y1: Y(h.upper), x2: xA, y2: Y(s.lower), stroke: col, 'stroke-width': 3 }, g);
      ui.s('line', { x1: xA + 30, y1: Y(h.lower), x2: xA + 30, y2: Y(s.upper), stroke: col, 'stroke-width': 3, 'stroke-dasharray': '6 3' }, g);
      ui.s('text', { x: xA - 4, y: 300, 'text-anchor': 'end', 'font-size': 11, fill: col }, g, '實線＝最大間隙，虛線＝最小間隙');
      const fmt = v => (v > 0 ? '+' : '') + v;
      rH.set(fmt(h.upper) + ' / ' + fmt(h.lower) + ' µm'); rS.set(fmt(s.upper) + ' / ' + fmt(s.lower) + ' µm');
      rHL.set((P.D + h.upper / 1000).toFixed(3) + ' / ' + (P.D + h.lower / 1000).toFixed(3));
      rSL.set((P.D + s.upper / 1000).toFixed(3) + ' / ' + (P.D + s.lower / 1000).toFixed(3));
      rC.set(fmt(f.maxClearance) + ' / ' + fmt(f.minClearance) + ' µm');
      rT.set({ clearance: '間隙配合', transition: '過渡配合', interference: '干涉（過盈）配合' }[f.type]);
      const p = PRESETS.find(x => x[1] === P.h && x[2] === P.s);
      warn.set((p ? p[3] + '。' : '') + (f.type === 'interference' ? `最大干涉 ${-f.minClearance} µm：組裝需壓入或熱套。` : f.type === 'transition' ? '可能是間隙也可能是干涉，取決於實際尺寸。' : `最小間隙 ${f.minClearance} µm：保證可以裝進去。`), f.type === 'clearance');
    }
    draw();
  });

  // 各加工法可達 IT 等級（概略，依設備與條件而異）
  const PROC = [['車削（粗）', 11, 13], ['車削（精）', 7, 9], ['銑削（精）', 7, 9], ['鑽孔', 10, 12], ['鉸孔', 6, 8], ['搪孔（精）', 6, 8], ['外圓研磨', 5, 7], ['內孔研磨/搪磨', 4, 6], ['線切割（精修）', 6, 8], ['3D 列印（金屬，未加工）', 11, 14]];
  SDK.registerWidget('itGradeChart', function (el) {
    ui.header(el, 'IT 等級：公差大小與加工方式', 'IT 數字每加 1，公差大約變成 1.6 倍。上圖是選定尺寸下 IT5–IT11 的公差寬度，下圖是各加工方式通常能達到的 IT 範圍（概略值）。');
    const svg = ui.svg(el, 760, 420), c = ui.controls(el);
    let D = 20;
    ui.slider(c, { label: '公稱尺寸 D', min: 3, max: 200, value: 20, unit: 'mm', onInput: v => { D = v; draw(); } });
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const ox = 150, W = 560;
      const vals = [5, 6, 7, 8, 9, 10, 11].map(n => [n, F.itTolerance(D, n)]);
      const mx = vals[vals.length - 1][1];
      vals.forEach(([n, v], i) => {
        const y = 20 + i * 24;
        ui.s('text', { x: ox - 10, y: y + 14, 'text-anchor': 'end', 'font-size': 13 }, g, 'IT' + n);
        ui.s('rect', { x: ox, y, width: Math.max(2, v / mx * W), height: 18, fill: n === 7 ? ui.c('accent2') : ui.c('accent'), rx: 3 }, g);
        ui.s('text', { x: ox + v / mx * W + 6, y: y + 14, 'font-size': 12 }, g, v + ' µm');
      });
      ui.s('text', { x: ox, y: 205, 'font-size': 12, fill: ui.c('muted') }, g, `Ø${D} mm；頭髮直徑約 70 µm，影印紙厚約 100 µm`);
      const top = 225, X = n => ox + (n - 4) / 10 * W;
      for (let n = 4; n <= 14; n++) { ui.s('line', { x1: X(n), y1: top, x2: X(n), y2: top + PROC.length * 18 + 4, stroke: ui.c('line') }, g); ui.s('text', { x: X(n), y: top - 4, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, 'IT' + n); }
      PROC.forEach(([n, a, b], i) => {
        const y = top + 4 + i * 18;
        ui.s('text', { x: ox - 10, y: y + 11, 'text-anchor': 'end', 'font-size': 12 }, g, n);
        ui.s('rect', { x: X(a), y, width: X(b) - X(a), height: 12, rx: 6, fill: ui.c('accent3'), opacity: .8 }, g);
      });
    }
    draw();
  });

  SDK.registerWidget('bearingFitGuide', function (el) {
    ui.header(el, '軸承配合怎麼選', '依「哪個環相對於負載方向在轉」決定誰要過盈。再看材料熱膨脹與過盈量會吃掉多少內部游隙。');
    const svg = ui.svg(el, 760, 250);
    const c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { rot: 'inner', load: 'normal', d: 20, D: 47, housing: 'al', dT: 40 };
    ui.select(c, { label: '哪一個環在轉？', options: [['inner', '內環轉、負載方向固定（多數轉軸）'], ['outer', '外環轉、負載方向固定（輪轂、惰輪）'], ['both', '負載方向不定 / 擺動']], value: 'inner', onChange: v => { P.rot = v; draw(); } });
    ui.select(c, { label: '負載大小', options: [['light', '輕（P ≤ 0.05C）'], ['normal', '一般（0.05C–0.1C）'], ['heavy', '重或衝擊（> 0.1C）']], value: 'normal', onChange: v => { P.load = v; draw(); } });
    ui.select(c, { label: '軸承座材料', options: [['steel', '鋼'], ['al', '鋁合金']], value: 'al', onChange: v => { P.housing = v; draw(); } });
    ui.number(c, { label: '軸承外徑 D', unit: 'mm', value: 47, onInput: v => { P.D = v; draw(); } });
    ui.slider(c, { label: '工作溫升 ΔT', min: 0, max: 80, value: 40, unit: '°C', onInput: v => { P.dT = v; draw(); } });
    const rS = ui.readout(o, '建議軸公差'), rH = ui.readout(o, '建議座孔公差'), rE = ui.readout(o, '溫升造成座孔多脹');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const tbl = {
        inner: { light: ['j6 / js6', 'H7'], normal: ['k5 / k6', 'H7 / J7'], heavy: ['m5 / m6', 'J7 / K7'] },
        outer: { light: ['g6 / h6', 'M7'], normal: ['g6 / h6', 'N7'], heavy: ['h6', 'P7'] },
        both: { light: ['j6 / k6', 'J7'], normal: ['k6', 'K7 / M7'], heavy: ['m6', 'M7 / N7'] },
      }[P.rot][P.load];
      rS.set(tbl[0]); rH.set(tbl[1]);
      const a1 = P.housing === 'al' ? 23e-6 : 11.5e-6, a2 = 11.5e-6;
      const dd = (a1 - a2) * P.D * P.dT * 1000;
      rE.set(dd.toFixed(1) + ' µm');
      // 流程示意
      const box = (x, y, w, t, on) => { ui.s('rect', { x, y, width: w, height: 40, rx: 8, fill: on ? ui.c('infobg') : ui.c('panel'), stroke: on ? ui.c('accent') : ui.c('line'), 'stroke-width': 2 }, g); ui.s('text', { x: x + w / 2, y: y + 25, 'text-anchor': 'middle', 'font-size': 13 }, g, t); };
      box(20, 20, 200, '負載相對哪個環旋轉？', true);
      box(260, 0, 220, '內環 → 內環過盈（軸 k、m）', P.rot === 'inner');
      box(260, 50, 220, '外環 → 外環過盈（孔 M、N、P）', P.rot === 'outer');
      box(260, 100, 220, '不定 → 兩邊都偏緊', P.rot === 'both');
      ui.arrow(g, 220, 40, 258, 20, ui.c('muted'), 1.5); ui.arrow(g, 220, 40, 258, 70, ui.c('muted'), 1.5); ui.arrow(g, 220, 40, 258, 120, ui.c('muted'), 1.5);
      box(520, 50, 220, '負載越大 → 越緊一級', true);
      ui.s('text', { x: 20, y: 190, 'font-size': 12, fill: ui.c('muted') }, g, '依據：SKF/NSK 型錄配合選用表（概略）。最終請依所用軸承型錄與游隙等級確認。');
      ui.s('text', { x: 20, y: 214, 'font-size': 12, fill: ui.c('muted') }, g, '過盈配合會讓內環膨脹、外環收縮，吃掉約 70–90% 的過盈量作為游隙減少（依壁厚而定）。');
      const msgs = [];
      if (P.housing === 'al' && P.dT > 0 && P.rot === 'inner') msgs.push(`鋁座溫升 ${P.dT}°C 時座孔比鋼外環多脹約 ${dd.toFixed(0)} µm，冷態用 H7 的話熱態可能變鬆，外環會滑轉。可改 J7/K7、加鋼襯套或用 O 環/防轉設計。`);
      warn.set(msgs.join(' ') || '✓ 依規則選擇。', !msgs.length);
    }
    draw();
  });
})();
