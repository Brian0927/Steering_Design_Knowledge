// 第 14 章：自由間隙量測模擬
(function () {
  const ui = SDK.ui, ST = SDK.steer;
  SDK.registerWidget('freePlayTest', function (el) {
    ui.header(el, '自由間隙量測：死區從哪裡來', '把前輪固定、來回轉方向盤，車輪（齒條）開始動之前方向盤能轉的角度就是自由間隙。FS T 2.8.4 限制總和 ≤ 7°。每個間隙來源都換算成方向盤角度再相加。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { j: 0.08, uj: 0.5, nuj: 2, spline: 0.5, rack: 0.15, m: 1.5, z: 14, run: true };
    ui.slider(c, { label: '齒輪背隙 j（節圓上）', min: 0, max: 0.3, step: 0.01, value: 0.08, unit: 'mm', fmt: v => v.toFixed(2), onInput: v => { P.j = v; } });
    ui.slider(c, { label: '每個萬向接頭間隙', min: 0, max: 2, step: 0.1, value: 0.5, unit: '°', fmt: v => v.toFixed(1), onInput: v => { P.uj = v; } });
    ui.slider(c, { label: '萬向接頭數量', min: 0, max: 3, step: 1, value: 2, onInput: v => { P.nuj = v; } });
    ui.slider(c, { label: '花鍵／快拆間隙', min: 0, max: 2, step: 0.1, value: 0.5, unit: '°', fmt: v => v.toFixed(1), onInput: v => { P.spline = v; } });
    ui.slider(c, { label: '齒條軸向間隙（襯套、球頭）', min: 0, max: 0.6, step: 0.01, value: 0.15, unit: 'mm', fmt: v => v.toFixed(2), onInput: v => { P.rack = v; } });
    ui.button(c, '⏯ 動畫', () => (P.run = !P.run));
    const rT = ui.readout(o, '總自由間隙'), rG = ui.readout(o, '小齒輪節圓 d'), rS = ui.readout(o, '方向盤每度齒條行程');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    let t = 0, rackPos = 0;
    function parts() {
      const d = P.m * P.z;
      const perDeg = ST.rackTravel(P.m, P.z, 1);
      return [
        ['齒輪背隙', ST.freePlayDeg(P.j, d), 'accent'],
        ['萬向接頭', P.uj * P.nuj, 'accent2'],
        ['花鍵／快拆', P.spline, 'accent3'],
        ['齒條軸向間隙', P.rack / perDeg, 'warn'],
      ];
    }
    function draw() {
      ui.clear(g);
      const ps = parts(), total = ps.reduce((a, p) => a + p[1], 0), half = total / 2;
      const wheel = 12 * Math.sin(t * 1.2);
      // 死區：齒條角度跟隨方向盤，但差距超過 half 才帶動
      if (wheel - rackPos > half) rackPos = wheel - half; else if (rackPos - wheel > half) rackPos = wheel + half;
      // 方向盤
      const cx = 110, cy = 120, R = 70;
      ui.s('circle', { cx, cy, r: R, fill: 'none', stroke: ui.c('text'), 'stroke-width': 8 }, g);
      const a = (wheel * 4 - 90) * Math.PI / 180; // 視覺放大 4 倍
      [0, 120, 240].forEach(k => { const b = a + k * Math.PI / 180; ui.s('line', { x1: cx, y1: cy, x2: cx + R * Math.cos(b), y2: cy + R * Math.sin(b), stroke: ui.c('text'), 'stroke-width': 5 }, g); });
      ui.s('text', { x: cx, y: cy + R + 26, 'text-anchor': 'middle', 'font-size': 12 }, g, '方向盤 ' + wheel.toFixed(1) + '°（畫面放大 ×4）');
      // 齒條
      const rx = 60, ry = 250, rw = 120, off = rackPos * 4;
      ui.s('rect', { x: rx + off, y: ry, width: rw, height: 14, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      ui.s('text', { x: rx + rw / 2, y: ry - 6, 'text-anchor': 'middle', 'font-size': 12 }, g, '齒條（車輪）');
      // 遲滯圖
      const ox = 290, oy = 150, S = 9;
      ui.s('line', { x1: ox, y1: oy, x2: ox + 260, y2: oy, stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox + 130, y1: 30, x2: ox + 130, y2: 270, stroke: ui.c('line') }, g);
      ui.s('text', { x: ox + 255, y: oy + 16, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, '方向盤角 →');
      ui.s('text', { x: ox + 136, y: 40, 'font-size': 11, fill: ui.c('muted') }, g, '車輪');
      const X = v => ox + 130 + v * S, Y = v => oy - v * S;
      ui.s('path', { d: ui.path([[X(-12), Y(-12 + half)], [X(12 - 2 * half), Y(12 - half)], [X(12), Y(12 - half)], [X(-12 + 2 * half), Y(-12 + half)], [X(-12), Y(-12 + half)]]), fill: ui.c('accent'), opacity: .12, stroke: ui.c('accent') }, g);
      ui.s('circle', { cx: X(wheel), cy: Y(rackPos), r: 5, fill: ui.c('warn') }, g);
      ui.s('line', { x1: X(-half), y1: oy + 12, x2: X(half), y2: oy + 12, stroke: ui.c('warn'), 'stroke-width': 3 }, g);
      ui.s('text', { x: X(0), y: oy + 28, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('warn') }, g, '死區 ' + total.toFixed(1) + '°');
      // 分項長條
      const bx = 590;
      ui.s('text', { x: bx, y: 30, 'font-size': 12, 'font-weight': 700 }, g, '各項貢獻（°）');
      let y0 = 270; const sc = 200 / 10;
      ps.forEach(([n, v, col]) => { const h = v * sc; y0 -= h; ui.s('rect', { x: bx + 10, y: y0, width: 40, height: h, fill: ui.c(col), opacity: .8 }, g); if (h > 10) ui.s('text', { x: bx + 56, y: y0 + h / 2 + 4, 'font-size': 10 }, g, n + ' ' + v.toFixed(1)); });
      ui.s('line', { x1: bx, y1: 270 - 7 * sc, x2: bx + 60, y2: 270 - 7 * sc, stroke: ui.c('warn'), 'stroke-width': 2, 'stroke-dasharray': '5 3' }, g);
      ui.s('text', { x: bx - 4, y: 270 - 7 * sc + 4, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('warn') }, g, '7°');
      rT.set(total.toFixed(2) + '°'); rG.set((P.m * P.z).toFixed(1) + ' mm（m' + P.m + '、z' + P.z + '）'); rS.set(ST.rackTravel(P.m, P.z, 1).toFixed(3) + ' mm/°');
      w.set(total > 7 ? '超過 FS T 2.8.4 的 7°：技術檢查不會通過。先處理最大的那一項。' : total > 4 ? '符合 7° 但餘裕不大：零件磨耗後可能超標，建議控制在 3–4° 以下。' : '自由間隙小，手感直接。', total <= 4);
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });
})();
