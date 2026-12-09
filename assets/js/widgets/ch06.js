// 第 6 章：軸承種類截面、DB/DF 配置、壽命與靜負荷
(function () {
  const { ui } = SDK, B = SDK.bearing;
  const TYPES = {
    dg: { n: '深溝滾珠 6xxx', rad: 3, ax: 2, mis: 1, ang: 0, note: '最通用。可承受徑向與中等雙向軸向力，便宜、好買。' },
    ac: { n: '單列斜角滾珠 72xx/73xx', rad: 3, ax: 3, mis: 0, ang: 30, note: '有接觸角（常 15°/25°/30°/40°），只能承受一個方向的軸向力，需成對使用並預壓。' },
    dac: { n: '雙列斜角滾珠 32xx/33xx', rad: 3, ax: 3, mis: 0, ang: 30, note: '等於兩個斜角軸承背對背做成一顆，可承受雙向軸向力與力矩，寬度較大。' },
    tr: { n: '圓錐滾子 302xx', rad: 4, ax: 3, mis: 0, ang: 15, note: '線接觸、承載大，需成對安裝與調整。輪轂常用。' },
    nd: { n: '滾針 NK/HK', rad: 3, ax: 0, mis: 0, ang: 0, note: '徑向尺寸極小、承載高，不能承受軸向力。軸要淬硬研磨當內環時精度要求高。' },
    th: { n: '推力滾針 AXK + AS 墊圈', rad: 0, ax: 4, mis: 0, ang: 90, note: '只承受軸向力，厚度很薄。常搭配徑向軸承使用。' },
    sp: { n: '球面滑動 / 桿端', rad: 4, ax: 2, mis: 4, ang: 0, note: '允許大角度擺動，用在拉桿兩端。FS T 10.2.5：需雙剪或用大墊圈擋住。' },
    pl: { n: '滑動軸套 bushing', rad: 3, ax: 1, mis: 1, ang: 0, note: '最簡單、可承受衝擊，但有間隙與摩擦，適合低速擺動。見第 10 章。' },
  };

  SDK.registerWidget('bearingTypes', function (el) {
    ui.header(el, '軸承種類截面與受力能力', '選一種軸承，看截面、接觸角（綠線）與能承受的負載方向。條狀表示能力（示意，非數值）。');
    const btns = ui.el('div', {}, el);
    const svg = ui.svg(el, 760, 300);
    const note = ui.el('div', { class: 'w-read', style: 'margin-top:.5rem;font-size:.9rem' }, el);
    let type = 'dg';
    ui.buttons(btns, { options: Object.keys(TYPES).map(k => [k, TYPES[k].n.split(' ')[0]]), value: 'dg', onChange: v => { type = v; draw(); } });
    const g = ui.s('g', {}, svg);
    function ring(x, y, w, h) { ui.s('rect', { x, y, width: w, height: h, rx: 4, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g); }
    function draw() {
      ui.clear(g);
      const T = TYPES[type], cx = 200, top = 40, H = 200, W = 120;
      // 軸中心線在下方
      ui.s('line', { x1: 40, y1: 280, x2: 360, y2: 280, stroke: ui.c('muted'), 'stroke-dasharray': '10 4 2 4' }, g);
      ui.s('text', { x: 44, y: 274, 'font-size': 11, fill: ui.c('muted') }, g, '軸中心線');
      const x0 = cx - W / 2;
      if (type === 'th') {
        ring(x0 - 20, top + 30, 16, 140); ring(x0 + W + 4, top + 30, 16, 140);
        for (let i = 0; i < 6; i++) ui.s('rect', { x: x0 + 10, y: top + 40 + i * 22, width: W - 20, height: 12, rx: 6, fill: ui.c('accent'), opacity: .8 }, g);
      } else if (type === 'sp' || type === 'pl') {
        ring(x0, top, W, 50);
        if (type === 'sp') { ui.s('path', { d: `M${x0},${top + 50} Q${cx},${top + 90} ${x0 + W},${top + 50} L${x0 + W},${top + 150} L${x0},${top + 150}Z`, fill: ui.c('accent'), opacity: .6 }, g); ui.s('rect', { x: x0, y: top + 150, width: W, height: 40, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g); }
        else { ui.s('rect', { x: x0, y: top + 50, width: W, height: 24, fill: ui.c('accent2'), opacity: .6 }, g); ui.s('rect', { x: x0, y: top + 78, width: W, height: 110, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g); ui.s('text', { x: cx, y: top + 66, 'text-anchor': 'middle', 'font-size': 11 }, g, '軸套（銅/POM/PTFE）'); }
      } else {
        ring(x0, top, W, 55); ring(x0, top + 145, W, 55);
        const rows = type === 'dac' ? [-1, 1] : [0];
        rows.forEach(s => {
          const bx = cx + s * 30, by = top + 100;
          if (type === 'tr') ui.s('path', { d: `M${bx - 26},${by - 32} L${bx + 26},${by - 22} L${bx + 26},${by + 22} L${bx - 26},${by + 32}Z`, fill: ui.c('accent'), opacity: .8 }, g);
          else if (type === 'nd') ui.s('rect', { x: bx - 50, y: by - 40, width: 100, height: 80, rx: 4, fill: ui.c('accent'), opacity: .8 }, g);
          else ui.s('circle', { cx: bx, cy: by, r: type === 'dac' ? 26 : 40, fill: ui.c('accent'), opacity: .85 }, g);
          // 接觸線
          const ang = (type === 'dac' ? s * T.ang : type === 'ac' ? T.ang : type === 'tr' ? T.ang : 0) * Math.PI / 180;
          const L = 75;
          ui.s('line', { x1: bx - L * Math.sin(ang), y1: by - L * Math.cos(ang), x2: bx + L * Math.sin(ang), y2: by + L * Math.cos(ang), stroke: ui.c('accent3'), 'stroke-width': 2.5 }, g);
        });
        if (type === 'ac') ui.s('text', { x: x0 + W + 6, y: top + 30, 'font-size': 12, fill: ui.c('accent3') }, g, '接觸角 α=' + T.ang + '°');
      }
      ui.s('text', { x: cx, y: top - 12, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }, g, T.n);
      // 能力條
      const bx = 430, items = [['徑向負載', T.rad], ['軸向負載', T.ax], ['容許傾斜/擺動', T.mis]];
      items.forEach(([n, v], i) => {
        const y = 70 + i * 50;
        ui.s('text', { x: bx, y, 'font-size': 13 }, g, n);
        for (let k = 0; k < 4; k++) ui.s('rect', { x: bx + 110 + k * 46, y: y - 14, width: 40, height: 18, rx: 3, fill: k < v ? ui.c('accent') : ui.c('line') }, g);
      });
      ui.arrow(g, 560, 250, 560, 200, ui.c('warn'), 3); ui.s('text', { x: 570, y: 230, 'font-size': 12, fill: ui.c('warn') }, g, '徑向');
      ui.arrow(g, 620, 270, 690, 270, ui.c('accent4'), 3); ui.s('text', { x: 630, y: 260, 'font-size': 12, fill: ui.c('accent4') }, g, '軸向');
      note.innerHTML = '<b>' + T.n + '</b>：' + T.note;
    }
    draw();
  });

  SDK.registerWidget('dbdfArrange', function (el) {
    ui.header(el, '成對斜角軸承：背對背 DB（O 型）vs 面對面 DF（X 型）', '綠色接觸線與軸心的交點距離叫「有效跨距」。DB 的跨距大、抗傾覆力矩強；DF 跨距小、較能容忍軸與座的對心誤差。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { mode: 'DB', ang: 30, pre: 1 };
    ui.buttons(c, { options: [['DB', '背對背 DB / O'], ['DF', '面對面 DF / X'], ['DT', '串聯 DT']], value: 'DB', onChange: v => { P.mode = v; draw(); } });
    ui.slider(c, { label: '接觸角 α', min: 15, max: 40, step: 5, value: 30, unit: '°', onInput: v => { P.ang = v; draw(); } });
    const rS = ui.readout(o, '有效跨距（示意）'), rM = ui.readout(o, '抗力矩能力'), rA = ui.readout(o, '軸向承載方向');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const cy = 260, top = 50, bw = 70, gap = 0, cxs = [300, 300 + bw];
      ui.s('line', { x1: 40, y1: cy, x2: 720, y2: cy, stroke: ui.c('muted'), 'stroke-dasharray': '10 4 2 4' }, g);
      const a = P.ang * Math.PI / 180;
      const dirs = P.mode === 'DB' ? [-1, 1] : P.mode === 'DF' ? [1, -1] : [1, 1];
      let xs = [];
      cxs.forEach((x0, i) => {
        ui.s('rect', { x: x0, y: top, width: bw, height: 40, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
        ui.s('rect', { x: x0, y: top + 110, width: bw, height: 40, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
        const bx = x0 + bw / 2, by = top + 75;
        ui.s('circle', { cx: bx, cy: by, r: 26, fill: ui.c('accent'), opacity: .85 }, g);
        const d = dirs[i];
        // 接觸線延伸到軸心線
        const t = (cy - by) / Math.cos(a);
        const xe = bx + d * Math.sin(a) * t;
        ui.s('line', { x1: bx - d * Math.sin(a) * 40, y1: by - Math.cos(a) * 40, x2: xe, y2: cy, stroke: ui.c('accent3'), 'stroke-width': 2.2 }, g);
        ui.s('circle', { cx: xe, cy, r: 5, fill: ui.c('accent3') }, g);
        xs.push(xe);
      });
      const span = Math.abs(xs[1] - xs[0]);
      if (P.mode !== 'DT') {
        ui.arrow(g, Math.min(...xs), cy - 14, Math.max(...xs), cy - 14, ui.c('warn'), 1.5);
        ui.arrow(g, Math.max(...xs), cy - 14, Math.min(...xs), cy - 14, ui.c('warn'), 1.5);
        ui.s('text', { x: (xs[0] + xs[1]) / 2, y: cy - 22, 'text-anchor': 'middle', 'font-size': 12, fill: ui.c('warn') }, g, '有效跨距');
      }
      ui.s('text', { x: 40, y: 30, 'font-size': 13 }, g, P.mode === 'DB' ? '接觸線向外張開（O 型）' : P.mode === 'DF' ? '接觸線向內收（X 型）' : '同方向：兩顆一起承受單方向大軸向力');
      rS.set(P.mode === 'DT' ? '—' : (span / bw).toFixed(2) + ' × 軸承寬');
      rM.set(P.mode === 'DB' ? '高（適合懸臂、需剛性）' : P.mode === 'DF' ? '低（容忍對心誤差）' : '低');
      rA.set(P.mode === 'DT' ? '單方向' : '雙方向');
    }
    draw();
  });

  SDK.registerWidget('l10Calc', function (el) {
    ui.header(el, '軸承壽命 L10 與靜負荷安全係數 s0', '轉向軸承轉速很低、大多是擺動，常常是「靜負荷」先成為限制。兩個都要看。');
    const c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const svg = ui.svg(el, 760, 200);
    const P = { C: 9.95, C0: 5.0, Fr: 1.5, Fa: 0.5, X: 0.56, Y: 1.8, rpm: 30, type: 3, s0req: 1.5 };
    ui.number(c, { label: '動額定負荷 C（kN，型錄）', value: 9.95, step: 0.1, onInput: v => { P.C = v; draw(); } });
    ui.number(c, { label: '靜額定負荷 C0（kN，型錄）', value: 5.0, step: 0.1, onInput: v => { P.C0 = v; draw(); } });
    ui.slider(c, { label: '徑向力 Fr', min: 0, max: 10, step: 0.1, value: 1.5, unit: 'kN', fmt: v => v.toFixed(1), onInput: v => { P.Fr = v; draw(); } });
    ui.slider(c, { label: '軸向力 Fa', min: 0, max: 5, step: 0.1, value: 0.5, unit: 'kN', fmt: v => v.toFixed(1), onInput: v => { P.Fa = v; draw(); } });
    ui.number(c, { label: '係數 X（型錄）', value: 0.56, step: 0.01, onInput: v => { P.X = v; draw(); } });
    ui.number(c, { label: '係數 Y（型錄）', value: 1.8, step: 0.1, onInput: v => { P.Y = v; draw(); } });
    ui.slider(c, { label: '等效轉速', min: 1, max: 300, value: 30, unit: 'rpm', onInput: v => { P.rpm = v; draw(); } });
    ui.buttons(c, { options: [[3, '球軸承 p=3'], [10 / 3, '滾子軸承 p=10/3']], value: 3, onChange: v => { P.type = +v; draw(); } });
    const rP = ui.readout(o, '等效動負荷 P'), rL = ui.readout(o, 'L10（百萬轉）'), rH = ui.readout(o, 'L10h（小時）'), rS0 = ui.readout(o, '靜安全係數 s0 = C0/P0');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const Pd = Math.max(P.Fr, B.equivalentLoad({ Fr: P.Fr, Fa: P.Fa, X: P.X, Y: P.Y }));
      if (!(P.C > 0) || !(P.C0 > 0) || !(P.X >= 0) || !(P.Y >= 0) || !(Pd > 0)) {
        [rP, rL, rH, rS0].forEach(r => r.set('—'));
        warn.set(!(Pd > 0) ? '負載為 0：壽命無限大，請輸入徑向力或軸向力。' : '請輸入正值：C、C0 必須大於 0，X、Y 不可為負。', false);
        return;
      }
      const L = B.l10Revs(P.C, Pd, P.type) / 1e6, Lh = B.l10Hours(P.C, Pd, P.rpm, P.type);
      const P0 = Math.max(P.Fr, 0.6 * P.Fr + 0.5 * P.Fa), s0 = P.C0 / P0;
      rP.set(Pd.toFixed(2) + ' kN'); rL.set(L < 1e4 ? L.toFixed(1) : L.toExponential(2)); rH.set(Lh < 1e6 ? Lh.toFixed(0) + ' h' : '> 10⁶ h'); rS0.set(s0.toFixed(2));
      // L10 曲線 vs P/C
      const ox = 60, oy = 170, W = 640, H = 140;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: ui.c('line') }, g);
      const map = r => [ox + r * W, oy - Math.min(H, Math.max(0, (Math.log10(B.l10Revs(1, r, P.type)) - 6) / 4 * H))];
      ui.s('path', { d: ui.path(Array.from({ length: 96 }, (_, i) => map(0.05 + i * 0.01))), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2.5 }, g);
      const cur = Pd / P.C; if (cur <= 1) { const [x, y] = map(Math.max(0.05, cur)); ui.s('circle', { cx: x, cy: y, r: 6, fill: ui.c('warn') }, g); }
      ui.s('text', { x: ox + W, y: oy + 16, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('muted') }, g, 'P / C →');
      ui.s('text', { x: ox + 6, y: oy - H + 4, 'font-size': 12, fill: ui.c('muted') }, g, 'log₁₀ L10 [轉]（6～10）');
      ui.s('text', { x: ox + 240, y: oy - H + 30, 'font-size': 12 }, g, 'P 加倍 → 壽命剩 1/8（球軸承）');
      warn.set(s0 < P.s0req ? `s0 = ${s0.toFixed(2)} 低於 1.5：大衝擊時滾道可能壓出凹痕（布氏壓痕），轉向會有「一格一格」的感覺。` : `✓ s0 = ${s0.toFixed(2)}。擺動運動的軸承另需注意偽布氏壓痕（false brinelling）與潤滑。`, s0 >= P.s0req);
    }
    draw();
  });
})();
