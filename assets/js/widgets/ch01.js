// 第 1 章：轉向鏈連動、Ackermann 幾何
(function () {
  const { ui } = SDK;
  const st = SDK.steer;

  SDK.registerWidget('steeringChain', function (el) {
    ui.header(el, '轉向鏈連動：方向盤 → 小齒輪 → 齒條 → 拉桿 → 車輪', '拖動方向盤角度，看小齒輪轉多少、齒條移動多少、車輪轉多少。俯視示意圖，比例已簡化。');
    const svg = ui.svg(el, 760, 360);
    const c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { th: 0, m: 2, z: 14, arm: 70 };
    const sTh = ui.slider(c, { label: '方向盤角度 θ', min: -180, max: 180, value: 0, unit: '°', onInput: v => { P.th = v; draw(); } });
    ui.slider(c, { label: '小齒輪模數 m', min: 1, max: 3, step: 0.25, value: 2, unit: 'mm', onInput: v => { P.m = v; draw(); } });
    ui.slider(c, { label: '小齒輪齒數 z', min: 10, max: 24, value: 14, onInput: v => { P.z = v; draw(); } });
    ui.slider(c, { label: '轉向臂長 (kingpin→拉桿球頭)', min: 50, max: 110, value: 70, unit: 'mm', onInput: v => { P.arm = v; draw(); } });
    const rTr = ui.readout(o, '齒條行程 s'), rC = ui.readout(o, 'C-factor（每圈行程）'), rD = ui.readout(o, '車輪轉角 δ（近似）'), rR = ui.readout(o, '整體轉向比 θ/δ');
    let anim = true;
    ui.button(c, '⏯ 自動擺動 開/關', () => (anim = !anim));
    const g = ui.s('g', {}, svg);
    function wheel(cx, cy, ang, parent) {
      const gg = ui.s('g', { transform: `translate(${cx},${cy}) rotate(${ang})` }, parent);
      ui.s('rect', { x: -14, y: -40, width: 28, height: 80, rx: 6, fill: ui.c('text'), opacity: .85 }, gg);
      ui.s('line', { x1: 0, y1: -55, x2: 0, y2: 55, stroke: ui.c('accent2'), 'stroke-dasharray': '4 4' }, gg);
    }
    function draw() {
      ui.clear(g);
      const s = st.rackTravel(P.m, P.z, P.th);
      const ratio = Math.max(-0.99, Math.min(0.99, s / P.arm));
      const delta = Math.asin(ratio) * 180 / Math.PI;
      const k = 1.3, cy = 250, rackY = 175, half = 160;
      // 車架參考
      ui.s('line', { x1: 380, y1: 20, x2: 380, y2: 345, stroke: ui.c('line'), 'stroke-dasharray': '6 6' }, g);
      ui.s('text', { x: 388, y: 340, 'font-size': 12, fill: ui.c('muted') }, g, '車身中心線');
      // 齒條殼
      ui.s('rect', { x: 380 - half - 20, y: rackY - 12, width: 2 * half + 40, height: 24, rx: 4, fill: 'none', stroke: ui.c('metal'), 'stroke-width': 2 }, g);
      // 齒條（含齒）
      const rx = 380 + s * k;
      const rack = ui.s('g', { transform: `translate(${s * k},0)` }, g);
      ui.s('rect', { x: 380 - half, y: rackY - 6, width: 2 * half, height: 12, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, rack);
      for (let x = 380 - 60; x <= 380 + 60; x += 8) ui.s('rect', { x: x - 2, y: rackY - 12, width: 4, height: 6, fill: ui.c('metaldark') }, rack);
      // 小齒輪
      const pg = ui.s('g', { transform: `translate(380,${rackY - 32}) rotate(${P.th})` }, g);
      const pr = P.m * P.z / 2 * 1.3;
      ui.s('circle', { r: pr, fill: ui.c('panel'), stroke: ui.c('accent'), 'stroke-width': 2.5 }, pg);
      for (let i = 0; i < P.z; i++) { const a = i / P.z * 2 * Math.PI; ui.s('line', { x1: pr * Math.cos(a), y1: pr * Math.sin(a), x2: (pr + 5) * Math.cos(a), y2: (pr + 5) * Math.sin(a), stroke: ui.c('accent'), 'stroke-width': 3 }, pg); }
      ui.s('line', { x1: 0, y1: 0, x2: pr, y2: 0, stroke: ui.c('accent2'), 'stroke-width': 2 }, pg);
      // 方向盤
      const sw = ui.s('g', { transform: `translate(120,90) rotate(${P.th})` }, g);
      ui.s('circle', { r: 48, fill: 'none', stroke: ui.c('text'), 'stroke-width': 7 }, sw);
      ui.s('line', { x1: -48, y1: 0, x2: 48, y2: 0, stroke: ui.c('text'), 'stroke-width': 5 }, sw);
      ui.s('line', { x1: 0, y1: 0, x2: 0, y2: 48, stroke: ui.c('text'), 'stroke-width': 5 }, sw);
      ui.s('circle', { cx: 0, cy: -48, r: 5, fill: ui.c('accent2') }, sw);
      ui.s('text', { x: 120, y: 165, 'text-anchor': 'middle', 'font-size': 12, fill: ui.c('muted') }, g, '方向盤（駕駛視角）');
      // 車輪＋轉向臂＋拉桿
      [-1, 1].forEach(side => {
        const kx = 380 + side * 270;
        const a = delta * Math.PI / 180;
        const tipX = kx - side * 0 + P.arm * 0.9 * Math.sin(-a) * -1, tipY = cy - P.arm * 0.9 * Math.cos(a);
        wheel(kx, cy, delta, g);
        ui.s('line', { x1: kx, y1: cy, x2: tipX, y2: tipY, stroke: ui.c('accent3'), 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        const endX = rx + side * half;
        ui.s('line', { x1: endX, y1: rackY, x2: tipX, y2: tipY, stroke: ui.c('accent4'), 'stroke-width': 4 }, g);
        ui.s('circle', { cx: tipX, cy: tipY, r: 5, fill: ui.c('accent4') }, g);
        ui.s('circle', { cx: endX, cy: rackY, r: 5, fill: ui.c('accent4') }, g);
        ui.s('circle', { cx: kx, cy, r: 4, fill: ui.c('warn') }, g);
      });
      ui.s('text', { x: 110, y: 300, 'font-size': 12, fill: ui.c('accent3') }, g, '綠＝轉向臂');
      ui.s('text', { x: 110, y: 318, 'font-size': 12, fill: ui.c('accent4') }, g, '紫＝轉向拉桿 tie rod');
      ui.s('text', { x: 110, y: 336, 'font-size': 12, fill: ui.c('warn') }, g, '紅點＝主銷 kingpin');
      rTr.set(ui.f(s, 1) + ' mm'); rC.set(ui.f(st.rackTravel(P.m, P.z, 360), 1) + ' mm/rev'); rD.set(ui.f(delta, 1) + '°');
      rR.set(Math.abs(delta) > 0.5 ? ui.f(P.th / delta, 1) + ' : 1' : '—');
      warn.set(Math.abs(ratio) >= 0.99 ? '轉向臂已接近與拉桿垂直的極限，實車必須在齒條上設限位（T 2.8.3）避免卡死。' : null);
    }
    let t0 = 0;
    ui.loop(el, (t) => { if (!anim) return; t0 = t; const v = Math.round(120 * Math.sin(t * 0.8)); sTh.set(v); P.th = v; draw(); });
    sTh.input.addEventListener('input', () => (anim = false));
    draw();
  });

  SDK.registerWidget('ackermann', function (el) {
    ui.header(el, 'Ackermann 轉向幾何', '理想 Ackermann：兩前輪的垂線與後軸延長線交於同一點（轉彎中心），輪胎不打滑。調整 Ackermann 百分比看交點如何分開。');
    const svg = ui.svg(el, 760, 420);
    const c = ui.controls(el), o = ui.outputs(el);
    const P = { L: 1530, t: 1200, d: 20, pct: 100 };
    ui.slider(c, { label: '外側輪角 δo', min: 2, max: 35, value: 20, unit: '°', onInput: v => { P.d = v; draw(); } });
    ui.slider(c, { label: 'Ackermann 百分比', min: -50, max: 150, step: 5, value: 100, unit: '%', onInput: v => { P.pct = v; draw(); } });
    ui.slider(c, { label: '軸距 L', min: 1525, max: 1700, step: 5, value: 1530, unit: 'mm', onInput: v => { P.L = v; draw(); } });
    ui.slider(c, { label: '前輪距 t', min: 1000, max: 1300, step: 10, value: 1200, unit: 'mm', onInput: v => { P.t = v; draw(); } });
    const rI = ui.readout(o, '理想內側輪角 δi'), rA = ui.readout(o, '實際內側輪角'), rR = ui.readout(o, '轉彎半徑（後軸中心）');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const ideal = st.ackermannInner(P.d, P.L, P.t);
      const inner = P.d + (ideal - P.d) * P.pct / 100;
      const R = P.L / Math.tan(P.d * Math.PI / 180) + P.t / 2; // 後軸中心到轉彎中心
      const scale = Math.min(0.11, 560 / (R + P.t));
      const xL = 120, xR = xL + P.t * scale, rearY = 360, frontY = rearY - P.L * scale;
      // 右轉：右輪為內側。車輪順時針轉 a，垂線方向 (cos a, sin a)
      const hit = (x, ang) => { const a = ang * Math.PI / 180; return x + (rearY - frontY) / Math.tan(a); };
      const wheel = (x, y, ang, col) => {
        const gg = ui.s('g', { transform: `translate(${x},${y}) rotate(${ang})` }, g);
        ui.s('rect', { x: -7, y: -22, width: 14, height: 44, rx: 3, fill: col }, gg);
      };
      const perp = (x, ang, col) => {
        const a = ang * Math.PI / 180, len = 2000;
        ui.s('line', { x1: x, y1: frontY, x2: x + len * Math.cos(a), y2: frontY + len * Math.sin(a), stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g);
      };
      ui.s('line', { x1: 20, y1: rearY, x2: 750, y2: rearY, stroke: ui.c('line'), 'stroke-dasharray': '6 6' }, g);
      ui.s('text', { x: 24, y: rearY + 20, 'font-size': 12, fill: ui.c('muted') }, g, '後軸延長線');
      ui.s('rect', { x: xL, y: frontY, width: xR - xL, height: rearY - frontY, fill: 'none', stroke: ui.c('metal'), 'stroke-width': 2 }, g);
      wheel(xL, rearY, 0, ui.c('metaldark')); wheel(xR, rearY, 0, ui.c('metaldark'));
      perp(xR, inner, ui.c('accent')); perp(xL, P.d, ui.c('accent2'));
      wheel(xR, frontY, inner, ui.c('accent')); wheel(xL, frontY, P.d, ui.c('accent2'));
      const hIn = hit(xR, inner), hOut = hit(xL, P.d);
      [[hIn, ui.c('accent')], [hOut, ui.c('accent2')]].forEach(([hx, col]) => { if (hx > 0 && hx < 760) ui.s('circle', { cx: hx, cy: rearY, r: 6, fill: col }, g); });
      ui.s('text', { x: xR + 14, y: frontY - 14, 'font-size': 12, fill: ui.c('accent') }, g, '內側輪');
      ui.s('text', { x: xL - 58, y: frontY - 14, 'font-size': 12, fill: ui.c('accent2') }, g, '外側輪');
      ui.s('text', { x: 400, y: 26, 'font-size': 14, 'text-anchor': 'middle' }, g,
        Math.abs(hIn - hOut) < 3 ? '兩條垂線交於同一點：理想 Ackermann（低速純滾動）' : (hIn < hOut ? '內側輪垂線先交：Ackermann 超過 100%' : '內側輪轉不夠：接近平行轉向或反 Ackermann'));
      rI.set(ui.f(ideal, 2) + '°'); rA.set(ui.f(inner, 2) + '°'); rR.set(ui.f(R / 1000, 2) + ' m');
    }
    draw();
  });
})();
