// 第 13 章：材料選擇圖（Ashby 式）
(function () {
  const ui = SDK.ui, MT = SDK.materials;
  const MODES = {
    tension: { t: '拉伸／扭轉桿（強度）', y: 'sy', yl: '降伏強度 σy [MPa]', slope: 1, f: 'σy / ρ' },
    beamStrength: { t: '彎曲樑（強度）', y: 'sy', yl: '降伏強度 σy [MPa]', slope: 1.5, f: 'σy^(2/3) / ρ' },
    stiffness: { t: '拉伸桿（剛性）', y: 'E', yl: '彈性模數 E [GPa]', slope: 1, f: 'E / ρ' },
    beamStiffness: { t: '彎曲樑（剛性）', y: 'E', yl: '彈性模數 E [GPa]', slope: 2, f: 'E^(1/2) / ρ' },
  };
  const COL = { al: 'accent', steel: 'metaldark', ti: 'accent2', comp: 'accent3', poly: 'warn' };
  SDK.registerWidget('materialChart', function (el) {
    ui.header(el, '材料選擇圖：誰最輕？', '對數座標。虛線是「同樣輕」的等指標線，點在線的左上方代表比參考材料更輕。比較依設計需求而不同：同一個零件，拉伸、彎曲、要強度或要剛性，排名都會變。');
    const svg = ui.svg(el, 760, 330), c = ui.controls(el);
    const P = { mode: 'tension', ref: 'al7075' };
    ui.buttons(c, { options: Object.keys(MODES).map(k => [k, MODES[k].t]), value: 'tension', onChange: v => { P.mode = v; draw(); } });
    ui.select(c, { label: '參考材料', options: MT.DATA.map(m => [m.id, m.n]), value: 'al7075', onChange: v => { P.ref = v; draw(); } });
    const table = ui.el('div', {}, el);
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const md = MODES[P.mode], ref = MT.get(P.ref);
      const ox = 70, oy = 290, W = 380, H = 260;
      const xr = [0.9, 20], yr = md.y === 'sy' ? [10, 2000] : [1, 300];
      const X = v => ox + Math.log10(v / xr[0]) / Math.log10(xr[1] / xr[0]) * W;
      const Y = v => oy - Math.log10(v / yr[0]) / Math.log10(yr[1] / yr[0]) * H;
      ui.s('rect', { x: ox, y: oy - H, width: W, height: H, fill: 'none', stroke: ui.c('line') }, g);
      [1, 2, 5, 10, 20].forEach(v => { ui.s('line', { x1: X(v), y1: oy, x2: X(v), y2: oy - H, stroke: ui.c('line'), opacity: .5 }, g); ui.s('text', { x: X(v), y: oy + 14, 'text-anchor': 'middle', 'font-size': 10, fill: ui.c('muted') }, g, v); });
      const yt = md.y === 'sy' ? [10, 30, 100, 300, 1000] : [1, 3, 10, 30, 100, 300];
      yt.forEach(v => { ui.s('line', { x1: ox, y1: Y(v), x2: ox + W, y2: Y(v), stroke: ui.c('line'), opacity: .5 }, g); ui.s('text', { x: ox - 4, y: Y(v) + 3, 'text-anchor': 'end', 'font-size': 10, fill: ui.c('muted') }, g, v); });
      ui.s('text', { x: ox + W / 2, y: oy + 30, 'text-anchor': 'middle', 'font-size': 11 }, g, '密度 ρ [g/cm³]');
      ui.s('text', { x: 14, y: oy - H / 2, 'font-size': 11, transform: `rotate(-90 14 ${oy - H / 2})`, 'text-anchor': 'middle' }, g, md.yl);
      // 等指標線：y = y_ref (ρ/ρ_ref)^slope
      const yAt = rho => ref[md.y] * Math.pow(rho / ref.rho, md.slope);
      const rhoAt = yv => ref.rho * Math.pow(yv / ref[md.y], 1 / md.slope);
      const r0 = Math.max(xr[0], rhoAt(yr[0])), r1 = Math.min(xr[1], rhoAt(yr[1]));
      ui.s('line', { x1: X(r0), y1: Y(yAt(r0)), x2: X(r1), y2: Y(yAt(r1)), stroke: ui.c('accent'), 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g);
      MT.DATA.forEach(m => {
        const x = X(m.rho), y = Y(m[md.y]);
        ui.s('circle', { cx: x, cy: y, r: m.id === P.ref ? 7 : 5, fill: ui.c(COL[m.cls]), stroke: m.iso ? 'none' : ui.c('warn'), 'stroke-width': 2, opacity: .9 }, g);
        const grp = MT.DATA.filter(q => q.cls === 'steel');
        if (md.y === 'E' && m.cls === 'steel') { if (m === grp[0]) ui.s('text', { x: x + 10, y: y + 4, 'font-size': 10 }, g, '各種鋼（E 幾乎相同）'); }
        else ui.s('text', { x: x + 8, y: y + 4, 'font-size': 10 }, g, m.n.split('（')[0]);
      });
      // 排名
      const ranked = MT.DATA.map(m => ({ m, rel: MT.relativeMass(m, ref, P.mode) })).sort((a, b) => a.rel - b.rel);
      ui.s('text', { x: 490, y: 24, 'font-size': 12, 'font-weight': 700 }, g, '相同需求下的相對質量（' + md.f + '）');
      ranked.forEach(({ m, rel }, i) => {
        const y = 40 + i * 28, wbar = Math.min(110, rel * 40);
        ui.s('text', { x: 490, y: y + 12, 'font-size': 11 }, g, m.n.split('（')[0]);
        ui.s('rect', { x: 606, y: y + 2, width: Math.max(1, wbar), height: 14, rx: 3, fill: ui.c(COL[m.cls]), opacity: .8 }, g);
        ui.s('text', { x: 610 + Math.max(1, wbar), y: y + 13, 'font-size': 10 }, g, '×' + rel.toFixed(2) + (m.iso ? '' : ' ⚠'));
      });
      table.innerHTML = '<p class="small">⚠ 紅框＝非等向材料（CFRP 依疊層方向、FDM 層間強度差）。FS T 3.4.4：轉向、煞車、懸吊零件不得使用會產生非等向強度的積層製造（如一般 FDM），除非證明各方向強度等效。數值為典型值，選材請以材料證明書為準。</p>';
    }
    draw();
  });
})();
