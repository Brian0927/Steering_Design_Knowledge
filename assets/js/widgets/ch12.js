// 第 12 章：加工流程動畫與切削參數
(function () {
  const ui = SDK.ui;
  const VC = { al: ['鋁合金', 200, 500], steel: ['碳鋼 S45C', 150, 250], alloy: ['調質鉻鉬鋼 SCM440', 100, 180], ss: ['不鏽鋼', 80, 150], ti: ['鈦合金', 40, 80] };
  const PROC = {
    turn: { t: '車削 turning', d: '工件旋轉、刀具直線移動。做軸、襯套、軸承座孔等所有「圓的」東西。', D: '工件直徑' },
    mill: { t: '銑削 milling', d: '刀具旋轉、工件（或主軸）沿 X/Y/Z 移動。做平面、口袋、支架外形。', D: '刀具直徑' },
    drill: { t: '鑽孔 drilling', d: '鑽頭旋轉並向下進給。深孔用啄鑽（peck）把切屑帶出來。精密孔要先鑽再鉸或搪。', D: '鑽頭直徑' },
    hob: { t: '滾齒 hobbing', d: '滾刀（像一支螺旋齒條）與齒胚按齒數比同步旋轉，齒形是「包絡」出來的，同一把滾刀可做同模數任意齒數。', D: '齒胚直徑' },
  };
  SDK.registerWidget('processAnim', function (el) {
    ui.header(el, '加工方式動畫與切削速度', '選一種加工方式看它怎麼動。切削速度 Vc = π·D·n / 1000（m/min），依材料與刀具查建議範圍再反推轉速。');
    const svg = ui.svg(el, 760, 280), c = ui.controls(el), o = ui.outputs(el);
    const P = { k: 'turn', mat: 'al', D: 30, n: 3000, run: true };
    ui.buttons(c, { options: Object.keys(PROC).map(k => [k, PROC[k].t.split(' ')[0]]), value: 'turn', onChange: v => { P.k = v; desc.textContent = PROC[v].d; dLab.textContent = PROC[v].D; } });
    ui.select(c, { label: '材料（碳化鎢刀具）', options: Object.keys(VC).map(k => [k, VC[k][0]]), value: 'al', onChange: v => { P.mat = v; } });
    const sD = ui.slider(c, { label: '直徑 D', min: 2, max: 80, step: 1, value: 30, unit: 'mm', onInput: v => { P.D = v; } });
    ui.slider(c, { label: '主軸轉速 n', min: 200, max: 12000, step: 100, value: 3000, unit: 'rpm', onInput: v => { P.n = v; } });
    ui.button(c, '⏯ 動畫', () => (P.run = !P.run));
    const dLab = sD.input.closest('.w-ctl').querySelector('span');
    dLab.textContent = PROC.turn.D;
    const rV = ui.readout(o, '切削速度 Vc'), rR = ui.readout(o, '建議 Vc'), rN = ui.readout(o, '建議轉速');
    const w = ui.warn(el);
    const desc = ui.el('p', { class: 'small' }, el, PROC.turn.d);
    const g = ui.s('g', {}, svg);
    let t = 0;
    const gear = SDK.gearOutline({ m: 6, z: 14, steps: 6 });
    function draw() {
      ui.clear(g);
      const k = P.k, ph = (t * 0.25) % 1;
      if (k === 'turn') {
        const y = 140, R = 60, x0 = 120, L = 460, cutX = x0 + L - ph * (L - 40);
        ui.s('rect', { x: 40, y: y - R - 20, width: 80, height: 2 * R + 40, fill: ui.c('metaldark') }, g);
        ui.s('text', { x: 46, y: y + R + 38, 'font-size': 11 }, g, '夾頭（旋轉）');
        ui.s('rect', { x: x0, y: y - R, width: cutX - x0, height: 2 * R, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        ui.s('rect', { x: cutX, y: y - R + 10, width: x0 + L - cutX, height: 2 * R - 20, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        for (let i = 0; i < 6; i++) { const yy = y - R + ((i / 6 + t * 0.8) % 1) * 2 * R; ui.s('line', { x1: x0, y1: yy, x2: cutX, y2: yy, stroke: ui.c('metaldark'), opacity: .3 }, g); }
        ui.s('path', { d: `M${cutX},${y - R + 10} L${cutX + 30},${y - R - 30} L${cutX + 60},${y - R - 30} L${cutX + 10},${y - R + 10} Z`, fill: ui.c('warn') }, g);
        ui.s('text', { x: cutX + 20, y: y - R - 38, 'font-size': 11, fill: ui.c('warn') }, g, '車刀 ← 進給');
        ui.arrow(g, x0 + 20, y + R + 20, x0 + 20, y + R + 4, ui.c('accent'), 2);
        ui.s('text', { x: x0 + 30, y: y + R + 22, 'font-size': 11, fill: ui.c('accent') }, g, '工件旋轉');
      } else if (k === 'mill') {
        const y = 140, x = 80 + ph * 520, rt = 26;
        ui.s('rect', { x: 60, y: 50, width: 600, height: 180, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
        ui.s('rect', { x: 80, y: y - rt, width: x - 80, height: 2 * rt, fill: ui.c('panel'), stroke: ui.c('metaldark') }, g);
        ui.s('circle', { cx: x, cy: y, r: rt, fill: ui.c('accent'), opacity: .4, stroke: ui.c('accent') }, g);
        for (let i = 0; i < 4; i++) { const a = t * 10 + i * Math.PI / 2; ui.s('line', { x1: x, y1: y, x2: x + rt * Math.cos(a), y2: y + rt * Math.sin(a), stroke: ui.c('accent'), 'stroke-width': 2 }, g); }
        ui.s('text', { x: 70, y: 44, 'font-size': 11 }, g, '俯視：立銑刀（4 刃）沿 X 進給切出槽');
      } else if (k === 'drill') {
        const x = 380, top = 80, depth = 150;
        const target = ph * depth, cyc = (t * 2) % 1, back = cyc > 0.8 ? (cyc - 0.8) / 0.2 : 0;
        const z = Math.max(0, target - back * target);
        ui.s('rect', { x: 200, y: top, width: 360, height: 180, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
        ui.s('path', { d: `M${x - 20},${top} L${x - 20},${top + target} L${x},${top + target + 12} L${x + 20},${top + target} L${x + 20},${top} Z`, fill: ui.c('panel') }, g);
        ui.s('rect', { x: x - 18, y: 10 + z, width: 36, height: top - 10 + 0, fill: ui.c('accent'), opacity: .7 }, g);
        ui.s('path', { d: `M${x - 18},${top + z} L${x},${top + z + 11} L${x + 18},${top + z} Z`, fill: ui.c('accent') }, g);
        for (let i = 0; i < 5; i++) { const yy = 10 + z + ((i / 5 + t) % 1) * (top - 10); ui.s('line', { x1: x - 18, y1: yy, x2: x + 18, y2: yy + 10, stroke: ui.c('panel'), 'stroke-width': 2 }, g); }
        ui.s('text', { x: 580, y: top + 20, 'font-size': 11 }, g, '鑽尖 118°');
        ui.s('text', { x: 580, y: top + 40, 'font-size': 11 }, g, '啄鑽：每進給約 1–3 D 退刀排屑');
      } else {
        const cx = 300, cy = 188, sc = 1.9, r = gear.r * sc;
        const ang = t * 0.4;
        const pts = gear.pts.map(([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)]);
        ui.s('path', { d: SDK.ptsToPath(pts, sc, cx, cy), fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 1.5 }, g);
        ui.s('circle', { cx, cy, r, fill: 'none', stroke: ui.c('accent'), 'stroke-dasharray': '4 4' }, g);
        // 齒條（滾刀軸截面）與節圓相切，速度 = ω r
        const pitch = Math.PI * 6 * sc, shift = (ang * gear.r * sc) % pitch, yP = cy - r;
        const rk = [];
        for (let i = -6; i < 8; i++) {
          const x = cx + i * pitch - shift, hw = pitch / 4, ad = 6 * sc, tan = Math.tan(20 * Math.PI / 180);
          rk.push([x - hw - ad * tan, yP - 1.25 * ad], [x - hw + 1.25 * ad * tan, yP + ad], [x + hw - 1.25 * ad * tan, yP + ad], [x + hw + ad * tan, yP - 1.25 * ad]);
        }
        ui.s('path', { d: ui.path([[rk[0][0], yP - 60], ...rk, [rk[rk.length - 1][0], yP - 60]]) + 'Z', fill: ui.c('warn'), opacity: .55, stroke: ui.c('warn') }, g);
        ui.s('text', { x: 560, y: 190, 'font-size': 11 }, g, '滾刀截面＝齒條');
        ui.s('text', { x: 560, y: 210, 'font-size': 11 }, g, '齒條速度 = ω × 節圓半徑');
        ui.s('text', { x: 560, y: 230, 'font-size': 11, fill: ui.c('accent') }, g, '虛線：節圓');
      }
      const v = VC[P.mat], Vc = Math.PI * P.D * P.n / 1000;
      const nLo = v[1] * 1000 / (Math.PI * P.D), nHi = v[2] * 1000 / (Math.PI * P.D);
      rV.set(Vc.toFixed(0) + ' m/min'); rR.set(v[1] + '–' + v[2] + ' m/min'); rN.set(Math.round(nLo) + '–' + Math.round(nHi) + ' rpm');
      const ok = Vc >= v[1] * 0.6 && Vc <= v[2] * 1.1;
      w.set(Vc > v[2] * 1.1 ? '切削速度太高：刀具過熱、快速磨耗。' : Vc < v[1] * 0.6 ? '切削速度偏低：效率差、容易積屑瘤（鋁尤其明顯）。' : '切削速度在建議範圍附近。', ok);
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });
})();
