// 第 2 章：漸開線生成、齒輪嚙合、自由間隙預算
(function () {
  const { ui } = SDK, G = SDK.gear;

  SDK.registerWidget('involuteDraw', function (el) {
    ui.header(el, '漸開線怎麼來：把線從圓柱上拉開', '想像基圓上纏著一條拉緊的線，線端的筆跡就是漸開線。注意：拉直的線段永遠與基圓相切，也永遠垂直於漸開線，這就是齒輪的「作用線」。');
    const svg = ui.svg(el, 640, 380), c = ui.controls(el), o = ui.outputs(el);
    let rb = 90, tMax = 1.4, play = true;
    const sT = ui.slider(c, { label: '展開角 t', min: 0, max: 1.6, step: 0.01, value: 0, unit: 'rad', fmt: v => v.toFixed(2), onInput: v => { play = false; draw(v); } });
    ui.slider(c, { label: '基圓半徑 rb（畫面單位）', min: 50, max: 120, value: 90, onInput: v => { rb = v; draw(sT.get()); } });
    ui.button(c, '⏯ 播放/暫停', () => (play = !play));
    const rR = ui.readout(o, '筆尖半徑 r = rb√(1+t²)'), rA = ui.readout(o, '該點壓力角 αr = arccos(rb/r)'), rI = ui.readout(o, 'inv αr = tan αr − αr');
    const g = ui.s('g', {}, svg), cx = 300, cy = 200;
    function draw(t) {
      ui.clear(g);
      ui.s('circle', { cx, cy, r: rb, fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2 }, g);
      ui.s('text', { x: cx - 12, y: cy + rb + 18, 'font-size': 13, fill: ui.c('accent') }, g, '基圓 base circle');
      const full = [], part = [];
      for (let k = 0; k <= 80; k++) { const tt = tMax * k / 80; const [x, y] = G.involutePoint(rb, tt); full.push([cx + x, cy - y]); if (tt <= t) part.push([cx + x, cy - y]); }
      ui.s('path', { d: ui.path(full), fill: 'none', stroke: ui.c('line'), 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g);
      if (part.length > 1) ui.s('path', { d: ui.path(part), fill: 'none', stroke: ui.c('accent2'), 'stroke-width': 3 }, g);
      const [px, py] = G.involutePoint(rb, t), tx = rb * Math.cos(t), ty = rb * Math.sin(t);
      // 纏繞在圓上的線（從切點往回）
      const arc = []; for (let k = 0; k <= 30; k++) { const a = t + (2.2) * k / 30; arc.push([cx + rb * Math.cos(a), cy - rb * Math.sin(a)]); }
      ui.s('path', { d: ui.path(arc), fill: 'none', stroke: ui.c('accent3'), 'stroke-width': 4 }, g);
      ui.s('line', { x1: cx + tx, y1: cy - ty, x2: cx + px, y2: cy - py, stroke: ui.c('accent3'), 'stroke-width': 3 }, g);
      ui.s('line', { x1: cx, y1: cy, x2: cx + px, y2: cy - py, stroke: ui.c('muted'), 'stroke-dasharray': '3 3' }, g);
      ui.s('line', { x1: cx, y1: cy, x2: cx + tx, y2: cy - ty, stroke: ui.c('muted'), 'stroke-dasharray': '3 3' }, g);
      ui.s('circle', { cx: cx + tx, cy: cy - ty, r: 4, fill: ui.c('accent3') }, g);
      ui.s('circle', { cx: cx + px, cy: cy - py, r: 6, fill: ui.c('accent2') }, g);
      ui.s('text', { x: cx + px + 10, y: cy - py - 6, 'font-size': 13, fill: ui.c('accent2') }, g, '筆尖');
      ui.s('text', { x: cx + (tx + px) / 2 + 6, y: cy - (ty + py) / 2 + 16, 'font-size': 12, fill: ui.c('accent3') }, g, '拉直的線 ⟂ 漸開線');
      const r = Math.hypot(px, py), ar = Math.acos(Math.min(1, rb / r));
      rR.set(ui.f(r / rb, 3) + ' × rb'); rA.set(ui.f(ar * 180 / Math.PI, 1) + '°'); rI.set(ui.f(G.inv(ar), 4));
    }
    ui.loop(el, (tt) => { if (!play) return; const v = (tt * 0.4) % 1.6; sT.set(+v.toFixed(2)); draw(v); });
    draw(0);
  });

  SDK.registerWidget('gearMesh', function (el) {
    ui.header(el, '齒輪嚙合模擬器', '真實漸開線齒形。改模數、齒數、壓力角與變位，觀察節圓、基圓、作用線、接觸比與根切警告。可切換成小齒輪＋齒條。');
    const svg = ui.svg(el, 760, 440), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { m: 2, z1: 14, z2: 28, a: 20, x: 0, mode: 'gear', run: true, zoom: false, phi: 0 };
    ui.buttons(c, { options: [['gear', '齒輪 × 齒輪'], ['rack', '小齒輪 × 齒條']], value: 'gear', onChange: v => { P.mode = v; draw(); } });
    ui.buttons(c, { options: [['all', '全圖'], ['zoom', '放大嚙合區']], value: 'all', onChange: v => { P.zoom = v === 'zoom'; draw(); } });
    ui.slider(c, { label: '模數 m', min: 1, max: 4, step: 0.5, value: 2, unit: 'mm', onInput: v => { P.m = v; draw(); } });
    ui.slider(c, { label: '小齒輪齒數 z₁', min: 8, max: 40, value: 14, onInput: v => { P.z1 = v; draw(); } });
    ui.slider(c, { label: '大齒輪齒數 z₂', min: 12, max: 60, value: 28, onInput: v => { P.z2 = v; draw(); } });
    ui.slider(c, { label: '壓力角 α', min: 14.5, max: 25, step: 0.5, value: 20, unit: '°', onInput: v => { P.a = v; draw(); } });
    ui.slider(c, { label: '小齒輪變位係數 x₁（大齒輪 x₂ = −x₁）', min: -0.5, max: 0.8, step: 0.05, value: 0, fmt: v => v.toFixed(2), onInput: v => { P.x = v; draw(); } });
    ui.button(c, '⏯ 轉動/停止', () => (P.run = !P.run));
    const rd = ui.readout(o, '節圓 d₁ / d₂'), rdb = ui.readout(o, '基圓 db₁'), rcd = ui.readout(o, '中心距 a'), rec = ui.readout(o, '接觸比 εα'), rzm = ui.readout(o, '不根切最少齒數'), rr = ui.readout(o, '齒數比 u');
    const g = ui.s('g', {}, svg);
    let cache;
    function build() {
      const g1 = SDK.gearOutline({ m: P.m, z: P.z1, alphaDeg: P.a, x: P.x });
      const g2 = P.mode === 'gear' ? SDK.gearOutline({ m: P.m, z: P.z2, alphaDeg: P.a, x: -P.x }) : null;
      cache = { g1, g2 };
    }
    function draw() {
      build();
      const { g1, g2 } = cache;
      ui.clear(g);
      const R1 = g1.r, a = P.a * Math.PI / 180;
      const cd = P.mode === 'gear' ? P.m * (P.z1 + P.z2) / 2 : 0;
      // 比例：放大模式以節點為中心
      let sc, c1x, c1y;
      if (P.zoom) { sc = 300 / (6 * P.m); c1x = 380 - R1 * sc; c1y = 220; }
      else {
        const left = g1.ra, right = P.mode === 'gear' ? cd + g2.ra : g1.r + 6 * P.m;
        sc = Math.min(680 / (left + right), 400 / (2 * Math.max(g1.ra, g2 ? g2.ra : 0)));
        c1x = 380 - (right - left) / 2 * sc;
        c1y = 220;
      }
      // 小齒輪（嚙合點在 +x 方向）
      const rot1 = P.phi;
      const tr = (pts, ang, cx, cy) => pts.map(([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)]);
      const pitchPtX = c1x + R1 * sc, pitchPtY = c1y;
      // 輔助圓
      const circ = (cx, r, col, dash, label) => { ui.s('circle', { cx, cy: c1y, r: r * sc, fill: 'none', stroke: col, 'stroke-width': 1.3, 'stroke-dasharray': dash || '' }, g); };
      ui.s('path', { d: SDK.ptsToPath(tr(g1.pts, rot1), sc, c1x, c1y), fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 1 }, g);
      circ(c1x, g1.r, ui.c('accent2'), '6 4'); circ(c1x, g1.rb, ui.c('accent'), '2 3');
      ui.s('circle', { cx: c1x, cy: c1y, r: 3, fill: ui.c('text') }, g);
      if (P.mode === 'gear') {
        const c2x = c1x + cd * sc;
        // 讓第 0 齒與小齒輪齒間交錯：大齒輪在 π 方向放「齒間」
        const rot2 = Math.PI + Math.PI / P.z2 - rot1 * P.z1 / P.z2;
        ui.s('path', { d: SDK.ptsToPath(tr(g2.pts, rot2), sc, c2x, c1y), fill: ui.c('panel'), stroke: ui.c('accent4'), 'stroke-width': 1.2 }, g);
        ui.s('circle', { cx: c2x, cy: c1y, r: g2.r * sc, fill: 'none', stroke: ui.c('accent2'), 'stroke-dasharray': '6 4' }, g);
        ui.s('circle', { cx: c2x, cy: c1y, r: g2.rb * sc, fill: 'none', stroke: ui.c('accent'), 'stroke-dasharray': '2 3' }, g);
        ui.s('circle', { cx: c2x, cy: c1y, r: 3, fill: ui.c('text') }, g);
        // 作用線：通過節點，與公法線夾 α；兩端為基圓切點
        const T1 = [c1x + g1.rb * sc * Math.cos(a), c1y - g1.rb * sc * Math.sin(a)];
        const T2 = [c2x - g2.rb * sc * Math.cos(a), c1y + g2.rb * sc * Math.sin(a)];
        ui.s('line', { x1: T1[0], y1: T1[1], x2: T2[0], y2: T2[1], stroke: ui.c('accent3'), 'stroke-width': 2 }, g);
        // 有效接觸段：兩齒頂圓與作用線交點
        const Lline = Math.hypot(T2[0] - T1[0], T2[1] - T1[1]);
        const u = [(T2[0] - T1[0]) / Lline, (T2[1] - T1[1]) / Lline];
        const s1 = Math.sqrt(g1.ra ** 2 - g1.rb ** 2) * sc, s2 = Math.sqrt(g2.ra ** 2 - g2.rb ** 2) * sc;
        const A = [T2[0] - u[0] * s2, T2[1] - u[1] * s2], B = [T1[0] + u[0] * s1, T1[1] + u[1] * s1];
        ui.s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: ui.c('warn'), 'stroke-width': 4, opacity: .8 }, g);
        ui.s('text', { x: T1[0] + 6, y: T1[1] - 6, 'font-size': 12, fill: ui.c('accent3') }, g, '作用線');
      } else {
        // 齒條：基準線與小齒輪節圓相切，變位時外移 x·m
        const ref = c1x + (R1 + P.x * P.m) * sc; // 齒條基準線（x 座標，齒條直立在右側）
        const p = Math.PI * P.m, shift = rot1 * R1; // 齒條沿 y 移動
        const ha = P.m, hf = 1.25 * P.m, ta = Math.tan(a);
        const y0 = -260 / sc, y1 = 260 / sc;
        const k0 = Math.floor((y0 - shift) / p) - 1;
        // 直接畫每個齒的梯形
        for (let k = k0; k * p + shift < y1 + p; k++) {
          const yc = k * p + shift + p / 2, hw = p / 4;
          const tipX = ref - ha * sc, rootX = ref + hf * sc;
          const poly = [[rootX, yc - hw - hf * ta], [tipX, yc - hw + ha * ta], [tipX, yc + hw - ha * ta], [rootX, yc + hw + hf * ta]];
          ui.s('path', { d: ui.path(poly.map(([X, Y]) => [X, c1y - Y * sc])) + 'Z', fill: ui.c('panel'), stroke: ui.c('accent4'), 'stroke-width': 1.2 }, g);
        }
        ui.s('rect', { x: ref + hf * sc, y: 0, width: 60, height: 440, fill: ui.c('panel'), stroke: ui.c('accent4') }, g);
        ui.s('line', { x1: ref, y1: 0, x2: ref, y2: 440, stroke: ui.c('accent2'), 'stroke-dasharray': '6 4' }, g);
        ui.s('text', { x: ref + 4, y: 16, 'font-size': 12, fill: ui.c('accent2') }, g, '齒條基準線');
        const T1 = [c1x + g1.rb * sc * Math.cos(a), c1y - g1.rb * sc * Math.sin(a)];
        const far = [pitchPtX + 200 * Math.sin(a), pitchPtY + 200 * Math.cos(a)];
        ui.s('line', { x1: T1[0], y1: T1[1], x2: far[0], y2: far[1], stroke: ui.c('accent3'), 'stroke-width': 2 }, g);
      }
      ui.s('circle', { cx: pitchPtX, cy: pitchPtY, r: 4, fill: ui.c('accent2') }, g);
      // 讀數
      const zmin = G.minTeethNoUndercut(P.a);
      const eps = P.mode === 'gear' ? G.contactRatio({ m: P.m, z1: P.z1, z2: P.z2, alphaDeg: P.a, x1: P.x, x2: -P.x }) : G.rackContactRatio({ m: P.m, z: P.z1, alphaDeg: P.a, x: P.x });
      rd.set(ui.f(P.m * P.z1, 1) + (P.mode === 'gear' ? ' / ' + ui.f(P.m * P.z2, 1) : ' / 齒條') + ' mm');
      rdb.set(ui.f(2 * g1.rb, 2) + ' mm'); rcd.set(P.mode === 'gear' ? ui.f(cd, 1) + ' mm' : '—');
      rec.set(ui.f(eps, 3)); rzm.set(ui.f(zmin, 1) + '（α=' + P.a + '°）'); rr.set(P.mode === 'gear' ? ui.f(P.z2 / P.z1, 2) : '—');
      const xmin = 1 - P.z1 * Math.sin(P.a * Math.PI / 180) ** 2 / 2;
      const msgs = [];
      if (P.x < xmin - 1e-9) msgs.push(`⚠ 根切：z₁=${P.z1} 在 α=${P.a}° 時需要變位 x₁ ≥ ${xmin.toFixed(2)} 才不會根切（圖中齒根以簡化方式繪製）。`);
      if (g1.pointed) msgs.push('⚠ 小齒輪齒頂變尖（變位太大），實務上需要齒頂修短。');
      if (P.mode === 'gear' && -P.x < 1 - P.z2 * Math.sin(P.a * Math.PI / 180) ** 2 / 2 - 1e-9) msgs.push('⚠ 大齒輪因負變位而根切。');
      if (eps < 1.2) msgs.push(`⚠ 接觸比 ${eps.toFixed(2)} 偏低（建議 ≥ 1.2），換齒時容易衝擊與噪音。`);
      warn.set(msgs.join(' ') || `✓ 沒有根切，接觸比 ${eps.toFixed(2)}：平均有 ${eps.toFixed(2)} 對齒同時嚙合。`, !msgs.length);
    }
    ui.loop(el, (t, dt) => { if (!P.run) return; P.phi += dt * 0.35; draw(); });
    draw();
  });

  SDK.registerWidget('playBudget', function (el) {
    ui.header(el, '自由間隙預算（T 2.8.4 ≤ 7°）', '轉向鏈上每個間隙都會累加到方向盤。左邊調每個來源的大小，右邊看「方向盤角度 vs 車輪角度」的遲滯迴圈：迴圈寬度就是自由間隙。');
    const svg = ui.svg(el, 760, 330), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { qr: 0.5, uj: 0.5, j: 0.08, d: 28, re: 0.1, m: 2, z: 14 };
    ui.slider(c, { label: '快拆/花鍵角間隙', min: 0, max: 3, step: 0.1, value: 0.5, unit: '°', onInput: v => { P.qr = v; draw(); } });
    ui.slider(c, { label: '萬向節或換向齒輪間隙', min: 0, max: 3, step: 0.1, value: 0.5, unit: '°', onInput: v => { P.uj = v; draw(); } });
    ui.slider(c, { label: '小齒輪–齒條圓周背隙 jt', min: 0, max: 0.4, step: 0.01, value: 0.08, unit: 'mm', onInput: v => { P.j = v; draw(); } });
    ui.slider(c, { label: '小齒輪節圓 d', min: 16, max: 40, value: 28, unit: 'mm', onInput: v => { P.d = v; draw(); } });
    ui.slider(c, { label: '桿端軸承＋拉桿連接軸向間隙（兩側合計）', min: 0, max: 0.5, step: 0.01, value: 0.1, unit: 'mm', onInput: v => { P.re = v; draw(); } });
    const rT = ui.readout(o, '方向盤總自由間隙');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const C = Math.PI * P.d; // mm/rev
      const items = [['快拆/花鍵', P.qr, ui.c('accent')], ['萬向節/換向', P.uj, ui.c('accent4')], ['齒輪背隙', SDK.steer.freePlayDeg(P.j, P.d), ui.c('accent2')], ['桿端/拉桿', P.re / C * 360, ui.c('accent3')]];
      const tot = items.reduce((s, i) => s + i[1], 0);
      // 長條堆疊
      const x0 = 20, w = 300, sc = w / 7.5;
      ui.s('text', { x: x0, y: 24, 'font-size': 14, 'font-weight': 700 }, g, '各來源換算到方向盤（°）');
      let y = 44;
      items.forEach(([n, v, col]) => {
        ui.s('text', { x: x0, y: y + 14, 'font-size': 13 }, g, n);
        ui.s('rect', { x: x0 + 90, y, width: Math.max(1, v * sc), height: 20, fill: col, rx: 3 }, g);
        ui.s('text', { x: x0 + 96 + v * sc, y: y + 15, 'font-size': 12 }, g, v.toFixed(2) + '°');
        y += 32;
      });
      ui.s('text', { x: x0, y: y + 22, 'font-size': 13, 'font-weight': 700 }, g, '總和');
      let xx = x0 + 90;
      items.forEach(([n, v, col]) => { ui.s('rect', { x: xx, y: y + 8, width: Math.max(0, Math.min(v * sc, 400 - xx)), height: 22, fill: col }, g); xx += v * sc; });
      ui.s('line', { x1: x0 + 90 + 7 * sc, y1: y, x2: x0 + 90 + 7 * sc, y2: y + 40, stroke: ui.c('warn'), 'stroke-width': 2.5 }, g);
      ui.s('text', { x: x0 + 90 + 7 * sc - 50, y: y + 52, 'font-size': 12, fill: ui.c('warn') }, g, '7° 上限');
      // 遲滯迴圈
      const ox = 420, oy = 290, W = 320, H = 250, k = W / 24; // ±12° 方向盤
      ui.s('line', { x1: ox, y1: oy - H / 2, x2: ox + W, y2: oy - H / 2, stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox + W / 2, y1: oy - H, x2: ox + W / 2, y2: oy, stroke: ui.c('line') }, g);
      ui.s('text', { x: ox + W - 4, y: oy - H / 2 - 6, 'font-size': 12, 'text-anchor': 'end', fill: ui.c('muted') }, g, '方向盤角 →');
      ui.s('text', { x: ox + W / 2 + 6, y: oy - H + 12, 'font-size': 12, fill: ui.c('muted') }, g, '車輪角 ↑');
      const hw = tot / 2, ratio = 0.5; // 示意：車輪角 = (θ ∓ hw)·ratio
      const up = [], dn = [];
      for (let th = -12; th <= 12; th += 0.25) { up.push([th, (th - hw) * ratio]); dn.push([th, (th + hw) * ratio]); }
      const map = ([a, b]) => [ox + W / 2 + a * k, oy - H / 2 - Math.max(-H / 2, Math.min(H / 2, b * k))];
      ui.s('path', { d: ui.path(up.map(map)) + ui.path(dn.slice().reverse().map(map)).replace('M', 'L') + 'Z', fill: ui.c('infobg'), stroke: ui.c('accent'), 'stroke-width': 2 }, g);
      const [ax] = map([-hw, 0]), [bx] = map([hw, 0]);
      ui.arrow(g, ax, oy - H / 2 + 22, bx, oy - H / 2 + 22, ui.c('warn'), 1.5);
      ui.s('text', { x: (ax + bx) / 2, y: oy - H / 2 + 40, 'text-anchor': 'middle', 'font-size': 12, fill: ui.c('warn') }, g, '寬度 = ' + tot.toFixed(2) + '°');
      rT.set(tot.toFixed(2) + '°');
      warn.set(tot > 7 ? `✗ ${tot.toFixed(2)}° 超過 7°，技術檢查不會通過。先從最大的來源下手。` : tot > 4 ? `△ ${tot.toFixed(2)}° 雖低於 7°，但磨耗與量測誤差會吃掉餘裕，建議設計目標更低。` : `✓ ${tot.toFixed(2)}°，有足夠餘裕。`, tot <= 4);
    }
    draw();
  });
})();
