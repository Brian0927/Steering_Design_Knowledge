// 第 3 章：齒輪種類展示、齒條與壓塊、萬向節速度波動
(function () {
  const { ui } = SDK;

  const TYPES = {
    spur: { n: '正齒輪 Spur', axes: '平行軸', eff: '98–99%', thrust: '無', adj: '靠中心距', cost: '低', note: '最簡單、最好加工。齒同時一整條線接觸，換齒有衝擊。' },
    helical: { n: '螺旋齒輪 Helical', axes: '平行軸', eff: '98–99%', thrust: '有（∝ tan β）', adj: '靠中心距', cost: '中', note: '齒斜著進入嚙合，接觸比高、較安靜、強度高；但產生軸向推力，軸承要能承受。' },
    bevel: { n: '直傘齒輪 Straight bevel', axes: '相交軸（常為 90°）', eff: '97–99%', thrust: '有（兩軸都有）', adj: '用墊片調整安裝距離', cost: '中高', note: '節圓變成節圓錐，可改變轉向柱方向。需要準確的安裝距離，否則背隙與接觸面偏移。' },
    spiral: { n: '螺旋傘齒輪 Spiral bevel', axes: '相交軸', eff: '97–99%', thrust: '大，且方向隨轉向改變', adj: '墊片調整，要求高', cost: '高', note: '比直傘齒更安靜、強度更高，但推力方向會隨旋轉方向反轉，軸承配置要能雙向承受。多半需外購或專業廠製作。' },
    worm: { n: '蝸桿蝸輪 Worm', axes: '交錯軸 90°', eff: '40–90%', thrust: '大', adj: '難', cost: '中高', note: '減速比大、可自鎖，但效率低、手感沉重且回正差，不適合賽車轉向。' },
    rack: { n: '齒條與小齒輪 Rack & pinion', axes: '旋轉 → 直線', eff: '95–98%', thrust: '直齒無；斜齒有', adj: '壓塊（yoke）預壓', cost: '中', note: 'FS 賽車最常見的下座方案：零件少、手感直接、可用壓塊消除背隙。' },
  };

  SDK.registerWidget('gearTypes', function (el) {
    ui.header(el, '齒輪種類圖鑑', '切換種類看示意動畫與比較。動畫為 2.5D 示意，非真實比例。');
    const btns = ui.el('div', {}, el);
    const svg = ui.svg(el, 760, 300), o = ui.outputs(el);
    const note = ui.el('div', { class: 'w-read', style: 'margin-top:.5rem;font-size:.9rem' }, el);
    const rA = ui.readout(o, '兩軸關係'), rE = ui.readout(o, '傳動效率（典型）'), rT = ui.readout(o, '軸向推力'), rJ = ui.readout(o, '背隙調整'), rC = ui.readout(o, '加工難度/成本');
    let type = 'spur';
    ui.buttons(btns, { options: Object.keys(TYPES).map(k => [k, TYPES[k].n.split(' ')[0]]), value: 'spur', onChange: v => { type = v; info(); } });
    function info() {
      const T = TYPES[type];
      rA.set(T.axes); rE.set(T.eff); rT.set(T.thrust); rJ.set(T.adj); rC.set(T.cost);
      note.innerHTML = '<b>' + T.n + '</b>：' + T.note;
    }
    const g = ui.s('g', {}, svg);
    // 2.5D：用橢圓代表從斜上方看的圓盤
    function disc(cx, cy, R, rx, ry, phi, z, helix, col, thick) {
      // 側面
      ui.s('rect', { x: cx - R * rx, y: cy, width: 2 * R * rx, height: thick, fill: col, opacity: .35 }, g);
      ui.s('ellipse', { cx, cy: cy + thick, rx: R * rx, ry: R * ry, fill: col, opacity: .35 }, g);
      // 齒（側面上的線）
      for (let i = 0; i < z; i++) {
        const a = phi + i * 2 * Math.PI / z;
        if (Math.sin(a) < 0) continue; // 只畫前側
        const x1 = cx + R * rx * Math.cos(a), x2 = cx + R * rx * Math.cos(a + helix);
        ui.s('line', { x1, y1: cy + R * ry * Math.sin(a), x2, y2: cy + thick + R * ry * Math.sin(a + helix), stroke: ui.c('metaldark'), 'stroke-width': 3 }, g);
      }
      // 頂面：帶齒的輪廓
      const pts = [], N = z * 8, h = Math.min(10, R * 0.12);
      for (let k = 0; k <= N; k++) {
        const a = phi + k / N * 2 * Math.PI, ph = ((k % 8) + 8) % 8;
        const r = R + (ph >= 2 && ph < 6 ? h : -h * 0.3);
        pts.push([cx + r * rx * Math.cos(a), cy + r * ry * Math.sin(a)]);
      }
      ui.s('path', { d: ui.path(pts) + 'Z', fill: ui.c('panel'), stroke: col, 'stroke-width': 2 }, g);
      ui.s('ellipse', { cx, cy, rx: R * 0.25 * rx, ry: R * 0.25 * ry, fill: 'none', stroke: col }, g);
    }
    function cone(cx, cy, R, h, phi, z, col, dir, spiral) {
      // dir: 1 = 錐尖朝右，-1 = 朝上
      for (let i = 0; i < z; i++) {
        const a = phi + i * 2 * Math.PI / z;
        let x1, y1, x2, y2;
        if (dir === 1) { x1 = cx; y1 = cy + R * Math.cos(a); x2 = cx + h; y2 = cy + R * 0.45 * Math.cos(a + spiral); }
        else { x1 = cx + R * Math.cos(a); y1 = cy; x2 = cx + R * 0.45 * Math.cos(a + spiral); y2 = cy - h; }
        if (Math.sin(a) < 0) continue;
        ui.s('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      }
      if (dir === 1) ui.s('ellipse', { cx, cy, rx: R * 0.3, ry: R, fill: 'none', stroke: col, 'stroke-width': 2 }, g);
      else ui.s('ellipse', { cx, cy, rx: R, ry: R * 0.3, fill: 'none', stroke: col, 'stroke-width': 2 }, g);
    }
    function frame(t) {
      ui.clear(g);
      const w = t * 0.9;
      if (type === 'spur' || type === 'helical') {
        const hx = type === 'helical' ? 0.5 : 0;
        disc(270, 110, 90, 1, 0.35, w, 18, hx, ui.c('accent'), 70);
        disc(420, 110, 60, 1, 0.35, -w * 1.5 + 0.13, 12, -hx, ui.c('accent2'), 70);
        if (type === 'helical') { ui.arrow(g, 470, 250, 560, 250, ui.c('warn'), 2.5); ui.s('text', { x: 570, y: 255, 'font-size': 14, fill: ui.c('warn') }, g, '軸向推力'); }
        ui.s('text', { x: 380, y: 290, 'text-anchor': 'middle', 'font-size': 14 }, g, '兩軸平行');
      } else if (type === 'bevel' || type === 'spiral') {
        const sp = type === 'spiral' ? 0.7 : 0;
        cone(300, 160, 90, 120, w, 20, ui.c('accent'), 1, sp);
        cone(420, 140, 90, 120, -w + 0.15, 20, ui.c('accent2'), -1, -sp);
        ui.s('line', { x1: 120, y1: 160, x2: 430, y2: 160, stroke: ui.c('muted'), 'stroke-dasharray': '5 5' }, g);
        ui.s('line', { x1: 420, y1: 290, x2: 420, y2: 10, stroke: ui.c('muted'), 'stroke-dasharray': '5 5' }, g);
        ui.s('text', { x: 440, y: 30, 'font-size': 13 }, g, '兩軸相交');
        ui.s('text', { x: 130, y: 150, 'font-size': 13 }, g, '節圓錐 pitch cone');
        if (type === 'spiral') ui.s('text', { x: 520, y: 240, 'font-size': 13, fill: ui.c('warn') }, g, '推力方向隨轉向反轉');
      } else if (type === 'worm') {
        // 蝸桿：橫向螺旋
        const cy = 220;
        ui.s('rect', { x: 180, y: cy - 30, width: 400, height: 60, rx: 20, fill: ui.c('metal2'), opacity: .5 }, g);
        for (let i = 0; i < 12; i++) { const x = 190 + ((i * 34 + w * 30) % 380); ui.s('line', { x1: x, y1: cy - 30, x2: x + 20, y2: cy + 30, stroke: ui.c('accent'), 'stroke-width': 4 }, g); }
        disc(380, 40, 110, 1, 0.3, w * 0.1, 30, 0, ui.c('accent2'), 40);
        ui.s('text', { x: 600, y: cy + 5, 'font-size': 13 }, g, '蝸桿轉一圈');
        ui.s('text', { x: 560, y: 60, 'font-size': 13 }, g, '蝸輪只轉一齒');
      } else {
        // 齒條
        const sh = Math.sin(w * 0.6) * 80;
        ui.s('rect', { x: 120 + sh, y: 200, width: 520, height: 40, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
        for (let x = 130; x < 640; x += 20) ui.s('rect', { x: x + sh - 4, y: 188, width: 8, height: 12, fill: ui.c('metaldark') }, g);
        const pg = ui.s('g', { transform: `translate(380,140) rotate(${Math.sin(w * 0.6) * 80 / 50 * 180 / Math.PI})` }, g);
        ui.s('circle', { r: 50, fill: ui.c('panel'), stroke: ui.c('accent'), 'stroke-width': 3 }, pg);
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; ui.s('line', { x1: 50 * Math.cos(a), y1: 50 * Math.sin(a), x2: 58 * Math.cos(a), y2: 58 * Math.sin(a), stroke: ui.c('accent'), 'stroke-width': 5 }, pg); }
        ui.s('line', { x1: 0, y1: 0, x2: 50, y2: 0, stroke: ui.c('accent2'), 'stroke-width': 3 }, pg);
        ui.arrow(g, 380, 270, 380 + Math.cos(w * 0.6) * 60, 270, ui.c('warn'), 2);
        ui.s('text', { x: 380, y: 295, 'text-anchor': 'middle', 'font-size': 13 }, g, '旋轉 → 直線');
      }
    }
    ui.loop(el, t => frame(t));
    info(); frame(0);
  });

  SDK.registerWidget('rackYoke', function (el) {
    ui.header(el, '齒條壓塊（yoke）與背隙', '截面示意：彈簧把壓塊推向齒條背面，讓齒條貼緊小齒輪，消除背隙。調整預壓與磨耗，看背隙與摩擦的取捨。');
    const svg = ui.svg(el, 760, 320), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { gap: 0.05, pre: 300, wear: 0, mu: 0.12 };
    ui.slider(c, { label: '壓塊與蓋板間隙（調整量）', min: 0, max: 0.2, step: 0.01, value: 0.05, unit: 'mm', onInput: v => { P.gap = v; draw(); } });
    ui.slider(c, { label: '彈簧預壓力', min: 0, max: 1000, step: 25, value: 300, unit: 'N', onInput: v => { P.pre = v; draw(); } });
    ui.slider(c, { label: '齒面磨耗（累積）', min: 0, max: 0.15, step: 0.01, value: 0, unit: 'mm', onInput: v => { P.wear = v; draw(); } });
    ui.slider(c, { label: '壓塊摩擦係數 μ', min: 0.04, max: 0.3, step: 0.01, value: 0.12, onInput: v => { P.mu = v; draw(); } });
    const rB = ui.readout(o, '圓周背隙（估）'), rF = ui.readout(o, '壓塊摩擦力 ≈ μ·F'), rT = ui.readout(o, '對應方向盤摩擦扭矩（d=28 mm）');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      // 齒條截面（圓棒，上方有齒），小齒輪在上方，壓塊在下方
      const cx = 300, cy = 170;
      ui.s('rect', { x: cx - 130, y: cy - 110, width: 260, height: 240, rx: 10, fill: 'none', stroke: ui.c('metal'), 'stroke-width': 3 }, g);
      ui.s('text', { x: cx - 125, y: cy - 115, 'font-size': 12, fill: ui.c('muted') }, g, '齒條殼體 housing');
      ui.s('circle', { cx, cy: cy - 62, r: 40, fill: ui.c('panel'), stroke: ui.c('accent'), 'stroke-width': 3 }, g);
      ui.s('text', { x: cx, y: cy - 58, 'text-anchor': 'middle', 'font-size': 12, fill: ui.c('accent') }, g, '小齒輪');
      const lift = Math.max(0, P.gap + P.wear - 0) * 60; // 放大顯示
      ui.s('circle', { cx, cy: cy + 18 + lift * 0, r: 30, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      ui.s('rect', { x: cx - 18, y: cy - 16, width: 36, height: 8, fill: ui.c('metaldark') }, g);
      ui.s('text', { x: cx, y: cy + 24, 'text-anchor': 'middle', 'font-size': 12 }, g, '齒條');
      // 壓塊
      const yy = cy + 48 + lift;
      ui.s('path', { d: `M${cx - 32},${yy} Q${cx},${yy + 18} ${cx + 32},${yy} L${cx + 32},${yy + 30} L${cx - 32},${yy + 30}Z`, fill: ui.c('accent3'), opacity: .7 }, g);
      ui.s('text', { x: cx + 40, y: yy + 20, 'font-size': 12, fill: ui.c('accent3') }, g, '壓塊 yoke（POM/青銅）');
      // 彈簧
      const sTop = yy + 30, sBot = cy + 125; let d = `M${cx},${sTop}`;
      for (let i = 1; i <= 8; i++) d += ` L${cx + (i % 2 ? 14 : -14)},${sTop + (sBot - sTop) * i / 8}`;
      ui.s('path', { d, fill: 'none', stroke: ui.c('accent4'), 'stroke-width': 2.5 }, g);
      ui.s('rect', { x: cx - 30, y: sBot, width: 60, height: 10, fill: ui.c('metaldark') }, g);
      ui.s('text', { x: cx + 36, y: sBot + 8, 'font-size': 12 }, g, '調整蓋/螺塞');
      ui.arrow(g, cx - 60, sBot - 10, cx - 60, sBot - 10 - Math.min(90, P.pre / 10), ui.c('warn'), 2.5);
      ui.s('text', { x: cx - 160, y: sBot - 20, 'font-size': 12, fill: ui.c('warn') }, g, '預壓 ' + P.pre + ' N');
      // 背隙模型（示意）：預壓夠大時背隙由間隙決定；預壓 0 時，背隙 = 間隙＋磨耗＋原始背隙
      const base = 0.10;
      const jt = P.pre > 0 ? Math.min(base, (P.gap + P.wear) * 2 * Math.tan(20 * Math.PI / 180)) : base + P.wear * 2 * Math.tan(20 * Math.PI / 180);
      const Ff = P.mu * P.pre, Tf = Ff * 0.014;
      rB.set(jt.toFixed(3) + ' mm（→ ' + SDK.steer.freePlayDeg(jt, 28).toFixed(2) + '°）'); rF.set(Ff.toFixed(0) + ' N'); rT.set(Tf.toFixed(2) + ' N·m');
      // 右側說明
      ui.s('text', { x: 470, y: 70, 'font-size': 13, 'font-weight': 700 }, g, '取捨');
      const lines = ['預壓 ↑ → 背隙 ↓，但摩擦 ↑、回正變差', '壓塊間隙決定「最多能退多少」', '磨耗會吃掉間隙 → 需可調或定期調整', '壓塊材料：POM、PTFE 襯、青銅'];
      lines.forEach((t, i) => ui.s('text', { x: 470, y: 100 + i * 24, 'font-size': 12 }, g, '• ' + t));
      warn.set(P.pre === 0 ? '沒有預壓：背隙完全由齒厚公差與中心距決定，磨耗後會變大。' : Tf > 1.5 ? '摩擦扭矩偏大，方向盤會變沉、回正變差。' : null);
    }
    draw();
  });

  SDK.registerWidget('ujPhase', function (el) {
    ui.header(el, '萬向節（Cardan/Hooke joint）的速度波動與相位', '單一萬向節在有夾角時，輸出角度會忽快忽慢。兩個萬向節如果相位正確且兩個夾角相等，波動可以互相抵銷。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el);
    const P = { b1: 25, b2: 25, phase: 0, n: 2 };
    ui.buttons(c, { options: [[1, '單一萬向節'], [2, '兩個萬向節']], value: 2, onChange: v => { P.n = +v; draw(); } });
    ui.slider(c, { label: '第一個萬向節夾角 β₁', min: 0, max: 40, value: 25, unit: '°', onInput: v => { P.b1 = v; draw(); } });
    ui.slider(c, { label: '第二個萬向節夾角 β₂', min: 0, max: 40, value: 25, unit: '°', onInput: v => { P.b2 = v; draw(); } });
    ui.slider(c, { label: '中間軸叉頭相位差', min: 0, max: 90, step: 5, value: 0, unit: '°', onInput: v => { P.phase = v; draw(); } });
    const rE = ui.readout(o, '最大角度誤差'), rS = ui.readout(o, '最大速比波動');
    const g = ui.s('g', {}, svg);
    const rad = d => d * Math.PI / 180;
    const uj = (th, b, ph) => Math.atan2(Math.sin(th - ph), Math.cos(th - ph) * Math.cos(rad(b))) + ph; // tan(θ2−φ) = tan(θ1−φ)/cos β
    function draw() {
      ui.clear(g);
      const ox = 60, oy = 150, W = 660, H = 120;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox, y1: oy - H, x2: ox, y2: oy + H, stroke: ui.c('line') }, g);
      ui.s('text', { x: ox + W, y: oy + 18, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('muted') }, g, '輸入角 0 → 360°');
      ui.s('text', { x: ox + 6, y: oy - H + 4, 'font-size': 12, fill: ui.c('muted') }, g, '輸出角誤差（°）');
      let maxE = 0, maxR = 1, pts = [], prev = null;
      for (let k = 0; k <= 360; k += 2) {
        const th = rad(k);
        let out = uj(th, P.b1, 0);
        if (P.n === 2) out = uj(out, P.b2, rad(90 + P.phase)); // 中間軸兩叉頭同相時，第二個十字軸相對轉 90°
        let e = (out - th) * 180 / Math.PI; e = ((e + 540) % 360) - 180;
        maxE = Math.max(maxE, Math.abs(e)); pts.push([ox + k / 360 * W, oy - e * (H / 8)]);
        if (prev != null) { const r = ((out - prev + 3 * Math.PI) % (2 * Math.PI) - Math.PI) / rad(2); maxR = Math.max(maxR, Math.abs(r)); }
        prev = out;
      }
      ui.s('path', { d: ui.path(pts), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2.5 }, g);
      [-8, -4, 4, 8].forEach(v => ui.s('text', { x: ox - 6, y: oy - v * H / 8 + 4, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, v));
      rE.set('±' + maxE.toFixed(2) + '°'); rS.set(((maxR - 1) * 100).toFixed(1) + '%');
    }
    draw();
  });
})();
