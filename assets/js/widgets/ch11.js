// 第 11 章：刀具半徑與內角、圓角/導角的使用時機
(function () {
  const ui = SDK.ui;

  // ---------- 內角半徑與刀具 ----------
  SDK.registerWidget('toolRadius', function (el) {
    ui.header(el, '內角半徑決定刀具大小', '銑刀是圓的，口袋（pocket）的內角一定會留下刀具半徑。內角 R 越小，刀越細、刀越長徑比越大、越慢越貴。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { R: 4, depth: 20, run: true };
    ui.slider(c, { label: '設計內角半徑 R', min: 0.5, max: 10, step: 0.5, value: 4, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.R = v; } });
    ui.slider(c, { label: '口袋深度 H', min: 2, max: 60, step: 1, value: 20, unit: 'mm', onInput: v => { P.depth = v; } });
    ui.button(c, '⏯ 動畫', () => (P.run = !P.run));
    const rD = ui.readout(o, '最大刀徑 D'), rLD = ui.readout(o, '長徑比 H/D'), rC = ui.readout(o, '相對加工時間');
    const w = ui.warn(el);
    const g = ui.s('g', {}, svg);
    let t = 0;
    function draw() {
      ui.clear(g);
      // 選刀：刀半徑比內角小約 10%，避免刀具在角落 180° 包覆而顫震
      const D = Math.max(1, Math.floor(P.R * 2 / 1.1 * 2) / 2), ld = P.depth / D;
      const sc = 6, ox = 40, oy = 30;
      // 毛胚與口袋（俯視）
      ui.s('rect', { x: ox - 10, y: oy - 10, width: 340, height: 240, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      const px = ox + 20, py = oy + 20, pw = 280, ph = 180, r = P.R * sc;
      ui.s('rect', { x: px, y: py, width: pw, height: ph, rx: Math.min(r, ph / 2), fill: ui.c('panel'), stroke: ui.c('text'), 'stroke-width': 1.5 }, g);
      ui.s('text', { x: px + 6, y: py + ph + 16, 'font-size': 11, fill: ui.c('muted') }, g, '俯視：口袋輪廓（R 依比例放大 ×' + sc + '）');
      // 刀具沿輪廓走：以刀中心路徑（內縮 D/2）
      const rt = D / 2 * sc, inset = rt;
      const L = [px + inset, py + inset, pw - 2 * inset, ph - 2 * inset], rc = Math.max(0, r - inset);
      const per = 2 * (L[2] - 2 * rc) + 2 * (L[3] - 2 * rc) + 2 * Math.PI * rc;
      let s = (t * 120) % per, cx, cy;
      const segs = [];
      segs.push(['l', L[0] + rc, L[1], 1, 0, L[2] - 2 * rc]);
      segs.push(['a', L[0] + L[2] - rc, L[1] + rc, -Math.PI / 2, 0]);
      segs.push(['l', L[0] + L[2], L[1] + rc, 0, 1, L[3] - 2 * rc]);
      segs.push(['a', L[0] + L[2] - rc, L[1] + L[3] - rc, 0, Math.PI / 2]);
      segs.push(['l', L[0] + L[2] - rc, L[1] + L[3], -1, 0, L[2] - 2 * rc]);
      segs.push(['a', L[0] + rc, L[1] + L[3] - rc, Math.PI / 2, Math.PI]);
      segs.push(['l', L[0], L[1] + L[3] - rc, 0, -1, L[3] - 2 * rc]);
      segs.push(['a', L[0] + rc, L[1] + rc, Math.PI, 1.5 * Math.PI]);
      for (const sg of segs) {
        const len = sg[0] === 'l' ? sg[5] : rc * Math.PI / 2;
        if (s <= len || sg === segs[segs.length - 1]) {
          if (sg[0] === 'l') { cx = sg[1] + sg[3] * s; cy = sg[2] + sg[4] * s; }
          else { const a = sg[3] + (rc > 0 ? s / rc : 0); cx = sg[1] + rc * Math.cos(a); cy = sg[2] + rc * Math.sin(a); }
          break;
        }
        s -= len;
      }
      ui.s('circle', { cx, cy, r: rt, fill: ui.c('accent'), opacity: .35, stroke: ui.c('accent') }, g);
      for (let k = 0; k < 3; k++) { const a = t * 12 + k * 2.094; ui.s('line', { x1: cx, y1: cy, x2: cx + rt * Math.cos(a), y2: cy + rt * Math.sin(a), stroke: ui.c('accent'), 'stroke-width': 1.5 }, g); }
      // 側視：刀具長度
      const sx = 450, sy = 70, hs = Math.min(4, 165 / Math.max(P.depth, 10));
      ui.s('text', { x: sx, y: 24, 'font-size': 12, 'font-weight': 700 }, g, '側視：刀徑 D = ' + D + ' mm，深 ' + P.depth + ' mm');
      ui.s('rect', { x: sx, y: sy + 40, width: 260, height: P.depth * hs + 20, fill: ui.c('metal'), stroke: ui.c('metaldark') }, g);
      const dw = Math.max(2, D * hs * 2);
      ui.s('rect', { x: sx + 80, y: sy + 40, width: 100, height: P.depth * hs, fill: ui.c('panel') }, g);
      ui.s('rect', { x: sx + 80 + 2, y: sy, width: dw, height: 40 + P.depth * hs, fill: ui.c('accent'), opacity: .7 }, g);
      ui.s('rect', { x: sx + 82 + dw / 2 - 12, y: sy - 24, width: 24, height: 24, fill: ui.c('metaldark') }, g);
      const rel = Math.max(1, (ld > 3 ? 1 + (ld - 3) * 0.6 : 1) * (10 / Math.max(D, 1)) ** 0.8);
      rD.set(D.toFixed(1) + ' mm'); rLD.set(ld.toFixed(1)); rC.set('×' + rel.toFixed(1));
      w.set(ld > 4 ? '長徑比 > 4：需要長刃或加長刀，要降轉速與進給、容易顫震，成本明顯上升。建議加大內角 R 或降低口袋深度。' : P.R < 1.5 ? '內角 R 很小：必須用 Ø3 以下的小刀，或改用 EDM。可以的話放大到 R ≥ H/3。' : '內角半徑合理：建議 R ≥ 口袋深度的 1/3，且比刀具半徑大約 10%。', ld <= 4 && P.R >= 1.5);
    }
    ui.loop(el, (tt, dt) => { if (P.run) t += dt; draw(); });
    draw();
  });

  // ---------- 圓角與導角 ----------
  const CASES = {
    shoulder: { t: '軸肩圓角 vs 軸承倒角', d: '軸肩圓角 r 必須小於軸承內環倒角 r_s,min，否則軸承無法貼平擋肩。但 r 越小應力集中越大，所以常用「讓切槽（undercut）」或間隔環兩全其美。' },
    leadin: { t: '壓入導角（lead-in chamfer）', d: '過盈或過渡配合的軸端與孔口要做 10°–30° 導角，讓零件自己對心、不刮傷配合面。導角長度至少大於干涉量的數倍，一般 0.5–2 mm。' },
    edge: { t: '去毛邊倒角（edge break）', d: '所有銳邊預設 C0.2–C0.5（圖面註記「未註明銳邊倒角 0.3」）。保護手、保護配合件、防止陽極處理在尖角脫落。不要每個邊都畫 3D 導角，加工時間會增加。' },
    stress: { t: '應力集中圓角', d: '截面變化處加大圓角可大幅降低 Kt。拖動 r/d 看 Kt 怎麼變（D/d = 1.5，彎曲）。' },
  };
  SDK.registerWidget('chamferUse', function (el) {
    ui.header(el, '圓角與導角：什麼時候用、多大', '四種常見情境。圓角主要為了強度；導角主要為了組裝與安全。');
    const svg = ui.svg(el, 760, 280), c = ui.controls(el), o = ui.outputs(el);
    const P = { k: 'shoulder', r: 0.6, rs: 1.0 };
    ui.buttons(c, { options: Object.keys(CASES).map(k => [k, CASES[k].t.split('（')[0]]), value: 'shoulder', onChange: v => { P.k = v; draw(); } });
    ui.slider(c, { label: '軸肩圓角 r', min: 0.1, max: 3, step: 0.1, value: 0.6, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.r = v; draw(); } });
    ui.slider(c, { label: '軸承倒角 r_s,min', min: 0.3, max: 2, step: 0.1, value: 1.0, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.rs = v; draw(); } });
    const rK = ui.readout(o, 'Kt（D/d=1.5，d=20）'), rT = ui.readout(o, '判定');
    const desc = ui.el('p', { class: 'small' }, el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const cs = CASES[P.k]; desc.textContent = cs.d;
      ui.s('text', { x: 20, y: 24, 'font-size': 14, 'font-weight': 700 }, g, cs.t);
      const kt = SDK.shaft.ktShoulderBending(30, 20, P.r);
      rK.set(kt.toFixed(2));
      if (P.k === 'shoulder' || P.k === 'stress') {
        const sc = 26, ox = 120, oy = 220;
        // 軸（剖面上半）：小徑段 d=20 → 大徑 D=30 的肩
        const R = P.r * sc;
        const shoulderX = ox + 200;
        ui.s('path', { d: `M${ox},${oy} L${ox},${oy - 70} L${shoulderX - R},${oy - 70} A${R},${R} 0 0 0 ${shoulderX},${oy - 70 - R} L${shoulderX},${oy - 150} L${ox + 420},${oy - 150} L${ox + 420},${oy} Z`, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
        if (P.k === 'shoulder') {
          const rs = P.rs * sc, bw = 120, bh = 50;
          const ok = P.r < P.rs;
          const bx = ok ? shoulderX - bw : shoulderX - bw - (R - rs * 0.9);
          ui.s('path', { d: `M${bx},${oy - 70} L${bx + bw - rs},${oy - 70} Q${bx + bw},${oy - 70} ${bx + bw},${oy - 70 - rs} L${bx + bw},${oy - 70 - bh} L${bx},${oy - 70 - bh} Z`, fill: ui.c('accent'), opacity: .35, stroke: ui.c('accent'), 'stroke-width': 2 }, g);
          ui.s('text', { x: bx + 10, y: oy - 70 - bh / 2 + 4, 'font-size': 12, fill: ui.c('accent') }, g, '軸承內環');
          if (!ok) ui.s('text', { x: shoulderX - 10, y: oy - 70 - bh - 10, 'font-size': 12, fill: ui.c('warn'), 'text-anchor': 'end' }, g, '縫隙！軸承沒貼到擋肩');
          rT.set(ok ? '✓ r < r_s,min，可貼平' : '✗ r ≥ r_s,min，頂到圓角');
        } else {
          // 應力雲：顏色隨 Kt
          const heat = Math.min(1, (kt - 1) / 1.5);
          ui.s('circle', { cx: shoulderX - R * 0.3, cy: oy - 70 - R * 0.3, r: 14 + 30 * heat, fill: ui.c('warn'), opacity: .15 + .45 * heat }, g);
          rT.set(kt > 2 ? '應力集中高，加大圓角' : kt > 1.6 ? '中等' : '良好');
        }
        ui.s('text', { x: shoulderX + 10, y: oy - 70 + 18, 'font-size': 12 }, g, 'r = ' + P.r.toFixed(1) + ' mm');
        ui.s('text', { x: ox + 4, y: oy + 18, 'font-size': 11, fill: ui.c('muted') }, g, '軸剖面（上半），放大 ×' + sc);
      } else if (P.k === 'leadin') {
        const ox = 140, oy = 70;
        ui.s('path', { d: `M${ox},${oy} L${ox + 260},${oy} L${ox + 260},${oy + 40} L${ox + 30},${oy + 40} L${ox},${oy + 70} Z`, fill: ui.c('metal'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
        ui.s('path', { d: `M${ox},${oy + 190} L${ox + 260},${oy + 190} L${ox + 260},${oy + 150} L${ox + 30},${oy + 150} L${ox},${oy + 120} Z`, fill: ui.c('metal'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
        ui.s('text', { x: ox + 270, y: oy + 30, 'font-size': 12 }, g, '座孔（孔口導角 15°–30°）');
        const sx = ox - 150 + 60 * (1 + Math.sin(Date.now() / 700));
        ui.s('path', { d: `M${sx - 160},${oy + 45} L${sx - 8},${oy + 45} L${sx},${oy + 53} L${sx},${oy + 137} L${sx - 8},${oy + 145} L${sx - 160},${oy + 145} Z`, fill: ui.c('accent'), opacity: .5, stroke: ui.c('accent'), 'stroke-width': 2 }, g);
        ui.s('text', { x: 20, y: oy + 220, 'font-size': 12 }, g, '軸端導角＋孔口導角 → 自動對心，壓入不刮傷');
        rT.set('建議 15°–30°、長 0.5–2 mm');
      } else {
        const ox = 160, oy = 70, b = 6;
        ui.s('path', { d: `M${ox},${oy + b} L${ox + b},${oy} L${ox + 300},${oy} L${ox + 300},${oy + 150} L${ox + b},${oy + 150} L${ox},${oy + 150 - b} Z`, fill: ui.c('metal'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
        ui.s('circle', { cx: ox + 3, cy: oy + 3, r: 18, fill: 'none', stroke: ui.c('warn'), 'stroke-dasharray': '4 3' }, g);
        ui.s('text', { x: ox + 26, y: oy - 8, 'font-size': 12, fill: ui.c('warn') }, g, 'C0.3 去毛邊（圖面一次註記）');
        ui.s('text', { x: ox, y: oy + 180, 'font-size': 12 }, g, '只有功能需要的導角（裝配導入、密封、外觀）才在 3D 模型畫出並標註。');
        rT.set('一般 C0.2–C0.5');
      }
    }
    ui.loop(el, () => { if (P.k === 'leadin') draw(); });
    draw();
  });
})();
