// 第 4 章：Lewis 彎曲、Hertz 接觸、模數選擇
(function () {
  const { ui } = SDK, G = SDK.gear;
  // 材料：HB 用於 AGMA 通體硬化鋼；鋁與塑膠僅供比較（以降伏或供應商資料，非 AGMA）
  const MATS = {
    s45c: { n: 'S45C 調質（HB≈220）', HB: 220, E: 206000, nu: 0.3 },
    scm440: { n: 'SCM440 調質（HB≈300）', HB: 300, E: 206000, nu: 0.3 },
    hard: { n: '鋼 高週波硬化（齒面 HRC≈55，芯部 HB≈300）', HB: 300, Sc: 1150, E: 206000, nu: 0.3 },
    al7075: { n: '7075-T6 鋁（比較用）', St: 150, Sc: 380, E: 71700, nu: 0.33 },
  };
  const allow = k => { const M = MATS[k]; const a = M.HB ? G.agmaAllowable(M.HB) : {}; return { St: M.St || a.St, Sc: M.Sc || a.Sc }; };
  const matOpts = Object.keys(MATS).map(k => [k, MATS[k].n]);

  SDK.registerWidget('lewisCalc', function (el) {
    ui.header(el, 'Lewis 齒根彎曲應力', '把齒當成懸臂樑：力作用在齒頂，最大彎曲應力發生在齒根。顏色越紅代表應力越接近容許值。');
    const svg = ui.svg(el, 760, 330), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { T: 65, m: 2.5, z: 14, b: 20, mat: 'scm440', KN: 1.3 };
    ui.slider(c, { label: '設計扭矩 T（小齒輪軸）', min: 10, max: 150, value: 65, unit: 'N·m', onInput: v => { P.T = v; draw(); } });
    ui.slider(c, { label: '模數 m', min: 1, max: 4, step: 0.25, value: 2.5, unit: 'mm', onInput: v => { P.m = v; draw(); } });
    ui.slider(c, { label: '齒數 z', min: 12, max: 30, value: 14, onInput: v => { P.z = v; draw(); } });
    ui.slider(c, { label: '齒寬 b', min: 8, max: 40, value: 20, unit: 'mm', onInput: v => { P.b = v; draw(); } });
    ui.select(c, { label: '材料', options: matOpts, value: 'scm440', onChange: v => { P.mat = v; draw(); } });
    ui.slider(c, { label: '壽命係數 Y_N（次數少時 >1）', min: 1, max: 2, step: 0.05, value: 1.3, fmt: v => v.toFixed(2), onInput: v => { P.KN = v; draw(); } });
    const rFt = ui.readout(o, '切向力 Ft = 2T/d'), rY = ui.readout(o, 'Lewis Y'), rS = ui.readout(o, '齒根應力 σ'), rA = ui.readout(o, '容許 St·Y_N'), rSF = ui.readout(o, '安全係數 SF');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const d = P.m * P.z, Ft = 2 * P.T * 1000 / d, Y = G.lewisY(P.z), sig = G.lewisStress({ Ft, b: P.b, m: P.m, Y });
      const A = allow(P.mat).St * P.KN, SF = A / sig;
      // 單齒放大圖：齒的徑向朝上，節圓在 baseY
      const out = SDK.gearOutline({ m: 1, z: P.z, alphaDeg: 20 });
      const sc = 70, cx = 230, baseY = 150;
      const lim = 1.15 * Math.PI / P.z;
      const pts = out.pts.filter(([x, y]) => Math.abs(Math.atan2(y, x)) < lim && x > 0).map(([x, y]) => [cx + y * sc, baseY - (x - out.r) * sc]);
      const col = SF < 1 ? ui.c('warn') : SF < 1.5 ? ui.c('accent2') : ui.c('accent3');
      const gt = g;
      ui.s('path', { d: ui.path(pts), fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, gt);
      ui.s('line', { x1: cx - 120, y1: baseY, x2: cx + 120, y2: baseY, stroke: ui.c('accent2'), 'stroke-dasharray': '6 4' }, gt);
      ui.s('text', { x: cx - 118, y: baseY - 6, 'font-size': 12, fill: ui.c('accent2') }, gt, '節圓');
      const rootY = baseY + (out.r - out.rf) * sc * 0.75, tipY = baseY - (out.ra - out.r) * sc;
      const halfW = (Math.PI / 2 * 1.15) / 2 * sc;
      ui.s('rect', { x: cx - halfW, y: rootY - 5, width: 2 * halfW, height: 10, fill: col, opacity: .8 }, gt);
      ui.s('text', { x: cx + halfW + 10, y: rootY + 4, 'font-size': 13, fill: col }, gt, '危險截面（齒根）');
      const a = 20 * Math.PI / 180;
      ui.arrow(gt, cx + 110 * Math.cos(a), tipY + 6 - 110 * Math.sin(a), cx + 6, tipY + 6, ui.c('warn'), 3);
      ui.s('text', { x: cx + 40, y: tipY - 50, 'font-size': 13, fill: ui.c('warn') }, gt, 'F（沿作用線）');
      // Lewis 拋物線（示意）
      const ph = (rootY - tipY);
      const parab = []; for (let k = -10; k <= 10; k++) { const u = k / 10; parab.push([cx + u * 0.9 * Math.PI / 2 * sc / 1.4, rootY - ph * (1 - u * u)]); }
      ui.s('path', { d: ui.path(parab), fill: 'none', stroke: ui.c('accent'), 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, gt);
      ui.s('text', { x: 470, y: 60, 'font-size': 13 }, g, '虛線：Lewis 內切拋物線');
      ui.s('text', { x: 470, y: 80, 'font-size': 12, fill: ui.c('muted') }, g, '（等強度樑，與齒廓相切處 = 危險截面）');
      // 長條：σ vs 容許
      const bx = 470, by = 140, bw = 260;
      const mx = Math.max(sig, A) * 1.15;
      ui.s('text', { x: bx, y: by - 8, 'font-size': 13, 'font-weight': 700 }, g, '應力 vs 容許');
      ui.s('rect', { x: bx, y: by, width: bw * sig / mx, height: 24, fill: col, rx: 3 }, g);
      ui.s('text', { x: bx + 6, y: by + 17, 'font-size': 12, fill: '#fff' }, g, 'σ ' + sig.toFixed(0) + ' MPa');
      ui.s('rect', { x: bx, y: by + 34, width: bw * A / mx, height: 24, fill: ui.c('accent'), opacity: .5, rx: 3 }, g);
      ui.s('text', { x: bx + 6, y: by + 51, 'font-size': 12 }, g, '容許 ' + A.toFixed(0) + ' MPa');
      rFt.set(Ft.toFixed(0) + ' N'); rY.set(Y.toFixed(3)); rS.set(sig.toFixed(1) + ' MPa'); rA.set(A.toFixed(0) + ' MPa'); rSF.set(SF.toFixed(2));
      const bm = P.b / P.m;
      const msgs = [];
      if (bm < 6 || bm > 16) msgs.push(`齒寬 b/m = ${bm.toFixed(1)}，一般建議約 8–16（Shigley：3p–5p）。太寬時負載集中在一端，太窄浪費模數。`);
      if (SF < 1.5) msgs.push(`安全係數 ${SF.toFixed(2)} 偏低。可加大模數、齒寬或換材料。`);
      warn.set(msgs.join(' ') || `✓ SF = ${SF.toFixed(2)}。注意 Lewis 未含動態、負載分布、應力集中等修正，正式設計請用 AGMA 2101 / ISO 6336。`, !msgs.length);
    }
    draw();
  });

  SDK.registerWidget('hertzCalc', function (el) {
    ui.header(el, 'Hertz 齒面接觸應力', '兩個彈性圓柱壓在一起，接觸區是一條窄帶，壓力分布呈半橢圓。曲率半徑越小、材料越硬（E 越大），接觸應力越高。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { T: 65, m: 2.5, z: 14, b: 20, rack: true, mat: 'hard', mat2: 'hard', ZN: 1.3 };
    ui.buttons(c, { options: [[1, '對手：齒條'], [0, '對手：同尺寸齒輪']], value: 1, onChange: v => { P.rack = !!+v; draw(); } });
    ui.slider(c, { label: '設計扭矩 T', min: 10, max: 150, value: 65, unit: 'N·m', onInput: v => { P.T = v; draw(); } });
    ui.slider(c, { label: '模數 m', min: 1, max: 4, step: 0.25, value: 2.5, unit: 'mm', onInput: v => { P.m = v; draw(); } });
    ui.slider(c, { label: '齒數 z', min: 12, max: 30, value: 14, onInput: v => { P.z = v; draw(); } });
    ui.slider(c, { label: '齒寬 b', min: 8, max: 40, value: 20, unit: 'mm', onInput: v => { P.b = v; draw(); } });
    ui.select(c, { label: '小齒輪材料', options: matOpts, value: 'hard', onChange: v => { P.mat = v; draw(); } });
    ui.select(c, { label: '齒條/對手材料', options: matOpts, value: 'hard', onChange: v => { P.mat2 = v; draw(); } });
    ui.slider(c, { label: '壽命係數 Z_N', min: 1, max: 1.6, step: 0.05, value: 1.3, fmt: v => v.toFixed(2), onInput: v => { P.ZN = v; draw(); } });
    const rS = ui.readout(o, '接觸應力 σH'), rA = ui.readout(o, '容許 Sc·Z_N（取較弱者）'), rB = ui.readout(o, '接觸半寬 a'), rSF = ui.readout(o, '安全係數');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const M1 = MATS[P.mat], M2 = MATS[P.mat2];
      const d1 = P.m * P.z, Ft = 2 * P.T * 1000 / d1;
      const sH = G.hertzContactStress({ Ft, b: P.b, d1, u: P.rack ? Infinity : 1, E1: M1.E, E2: M2.E, nu1: M1.nu, nu2: M2.nu });
      const A = Math.min(allow(P.mat).Sc, allow(P.mat2).Sc) * P.ZN, SF = A / sH;
      // 接觸半寬 a = 2 σH / (π · E*·(1/R)) 形式；此處用 a = σH · π / ... 改用 b = sqrt(4F R/(π L E*))
      const al = 20 * Math.PI / 180, R1 = d1 * Math.sin(al) / 2, Rinv = 1 / R1 + (P.rack ? 0 : 1 / R1);
      const Es = 1 / ((1 - M1.nu ** 2) / M1.E + (1 - M2.nu ** 2) / M2.E);
      const Fn = Ft / Math.cos(al), half = Math.sqrt(4 * Fn / (Math.PI * P.b * Es * Rinv));
      // 圖：上圓（小齒輪曲率）、下方平面或圓
      const cx = 250, cy = 150, R = 90;
      ui.s('circle', { cx, cy: cy - R + 2, r: R, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      if (P.rack) ui.s('rect', { x: cx - 160, y: cy + 2, width: 320, height: 60, fill: ui.c('panel'), stroke: ui.c('accent4'), 'stroke-width': 2 }, g);
      else ui.s('circle', { cx, cy: cy + R + 2, r: R, fill: ui.c('panel'), stroke: ui.c('accent4'), 'stroke-width': 2 }, g);
      const wpx = Math.min(140, half * 300);
      const ell = []; for (let k = -20; k <= 20; k++) { const u = k / 20; ell.push([cx + u * wpx, cy + 2 - 70 * Math.sqrt(1 - u * u) * Math.min(1, sH / 1500)]); }
      ui.s('path', { d: ui.path(ell) + 'Z', fill: ui.c('warn'), opacity: .55 }, g);
      ui.s('text', { x: cx, y: cy - 2 * R + 30, 'text-anchor': 'middle', 'font-size': 12 }, g, '節點處曲率半徑 ρ = d·sinα/2 = ' + R1.toFixed(1) + ' mm');
      ui.s('text', { x: cx + wpx + 8, y: cy - 30, 'font-size': 12, fill: ui.c('warn') }, g, '半橢圓壓力分布');
      ui.s('text', { x: 480, y: 60, 'font-size': 13, 'font-weight': 700 }, g, '接觸疲勞的樣子');
      ['點蝕 pitting：齒面出現小坑', '剝落 spalling：坑連成片', '刮傷 scuffing：潤滑膜破裂'].forEach((t, i) => ui.s('text', { x: 480, y: 86 + i * 22, 'font-size': 12 }, g, '• ' + t));
      ui.s('text', { x: 480, y: 170, 'font-size': 12, fill: ui.c('muted') }, g, '最大剪應力在表面下約 0.78a 深處，');
      ui.s('text', { x: 480, y: 188, 'font-size': 12, fill: ui.c('muted') }, g, '所以表面硬化層要夠深。');
      rS.set(sH.toFixed(0) + ' MPa'); rA.set(A.toFixed(0) + ' MPa'); rB.set(half.toFixed(3) + ' mm'); rSF.set(SF.toFixed(2));
      warn.set(SF < 1 ? `σH 超過容許值：齒面會很快點蝕。提高齒面硬度、加大節圓或齒寬。${(MATS[P.mat].St || MATS[P.mat2].St) ? '鋁合金的接觸強度很低，用在齒輪齒條要特別小心。' : ''}` : SF < 1.2 ? '安全係數偏低。' : '✓ 接觸應力在容許範圍內。', SF >= 1.2);
    }
    draw();
  });

  SDK.registerWidget('moduleSelector', function (el) {
    ui.header(el, '模數選擇器', '固定扭矩、齒數、齒寬比 b/m 與材料，看彎曲與接觸安全係數隨模數變化，找出最小可用的標準模數。');
    const svg = ui.svg(el, 760, 300), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { T: 65, z: 14, bm: 8, mat: 'hard', SFt: 1.5, KN: 1.0 };
    ui.slider(c, { label: '設計扭矩 T', min: 10, max: 150, value: 65, unit: 'N·m', onInput: v => { P.T = v; draw(); } });
    ui.slider(c, { label: '齒數 z', min: 12, max: 30, value: 14, onInput: v => { P.z = v; draw(); } });
    ui.slider(c, { label: '齒寬比 b/m', min: 6, max: 16, value: 8, onInput: v => { P.bm = v; draw(); } });
    ui.select(c, { label: '材料（小齒輪與齒條相同）', options: matOpts, value: 'hard', onChange: v => { P.mat = v; draw(); } });
    ui.slider(c, { label: '目標安全係數', min: 1, max: 3, step: 0.1, value: 1.5, fmt: v => v.toFixed(1), onInput: v => { P.SFt = v; draw(); } });
    ui.slider(c, { label: '壽命係數 Y_N = Z_N（無依據請用 1.0）', min: 1, max: 1.5, step: 0.05, value: 1.0, fmt: v => v.toFixed(2), onInput: v => { P.KN = v; draw(); } });
    const rM = ui.readout(o, '建議最小標準模數'), rD = ui.readout(o, '節圓 d / 齒寬 b'), rC = ui.readout(o, 'C-factor');
    const g = ui.s('g', {}, svg);
    const MODS = [1, 1.25, 1.5, 2, 2.5, 3, 4];
    function sf(m) {
      const d = m * P.z, b = P.bm * m, Ft = 2 * P.T * 1000 / d, M = MATS[P.mat], A = allow(P.mat);
      const sb = G.lewisStress({ Ft, b, m, Y: G.lewisY(P.z) }), sh = G.hertzContactStress({ Ft, b, d1: d, u: Infinity, E1: M.E, E2: M.E, nu1: M.nu, nu2: M.nu });
      return { b: A.St * P.KN / sb, h: A.Sc * P.KN / sh };
    }
    function draw() {
      ui.clear(g);
      const ox = 60, oy = 260, W = 640, H = 220, ymax = 4;
      const X = m => ox + (m - 1) / 3 * W, Yv = v => oy - Math.min(ymax, v) / ymax * H;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: ui.c('line') }, g);
      MODS.forEach(m => { ui.s('line', { x1: X(m), y1: oy, x2: X(m), y2: oy + 5, stroke: ui.c('muted') }, g); ui.s('text', { x: X(m), y: oy + 20, 'text-anchor': 'middle', 'font-size': 12 }, g, m); });
      [1, 2, 3, 4].forEach(v => ui.s('text', { x: ox - 8, y: Yv(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, v));
      ui.s('text', { x: ox + W, y: oy + 38, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('muted') }, g, '模數 m [mm]');
      ui.s('line', { x1: ox, y1: Yv(P.SFt), x2: ox + W, y2: Yv(P.SFt), stroke: ui.c('warn'), 'stroke-dasharray': '6 4' }, g);
      ui.s('text', { x: ox + 4, y: Yv(P.SFt) - 6, 'font-size': 12, fill: ui.c('warn') }, g, '目標 SF');
      const pb = [], ph = [];
      for (let m = 1; m <= 4.001; m += 0.05) { const s = sf(m); pb.push([X(m), Yv(s.b)]); ph.push([X(m), Yv(s.h)]); }
      ui.s('path', { d: ui.path(pb), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 2.5 }, g);
      ui.s('path', { d: ui.path(ph), fill: 'none', stroke: ui.c('accent2'), 'stroke-width': 2.5 }, g);
      ui.s('text', { x: ox + W - 4, y: pb[pb.length - 1][1] - 6, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('accent') }, g, '彎曲 SF');
      ui.s('text', { x: ox + W - 4, y: ph[ph.length - 1][1] + 16, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('accent2') }, g, '接觸 SF');
      const ok = MODS.find(m => { const s = sf(m); return s.b >= P.SFt && s.h >= P.SFt; });
      if (ok) { ui.s('circle', { cx: X(ok), cy: Yv(Math.min(sf(ok).b, sf(ok).h)), r: 7, fill: 'none', stroke: ui.c('ok'), 'stroke-width': 3 }, g); }
      rM.set(ok ? 'm = ' + ok + ' mm' : '超出 m=4 仍不足');
      rD.set(ok ? (ok * P.z).toFixed(1) + ' / ' + (ok * P.bm).toFixed(1) + ' mm' : '—');
      rC.set(ok ? (Math.PI * ok * P.z).toFixed(1) + ' mm/rev' : '—');
      warn.set(ok ? `模數決定 C-factor：m=${ok}、z=${P.z} 時方向盤每轉一圈齒條走 ${(Math.PI * ok * P.z).toFixed(0)} mm。若轉向比不合，改齒數或轉向臂長而不是硬改模數。` : '扭矩太大或材料太弱：考慮更硬的材料、更多齒數或更寬的齒。', !!ok);
    }
    draw();
  });
})();
