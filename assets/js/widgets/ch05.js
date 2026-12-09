// 第 5 章：軸的負載圖、應力集中、扭轉剛性
(function () {
  const { ui } = SDK, S = SDK.shaft;
  const MAT = {
    '4130': { n: '4130 鉻鉬鋼（正常化）', Sy: 435, G: 80000, rho: 7.85 },
    s45c: { n: 'S45C 調質', Sy: 490, G: 79300, rho: 7.85 },
    al7075: { n: '7075-T6 鋁', Sy: 503, G: 26900, rho: 2.81 },
    al6061: { n: '6061-T6 鋁', Sy: 276, G: 26000, rho: 2.70 },
    ti: { n: 'Ti-6Al-4V 鈦', Sy: 880, G: 44000, rho: 4.43 },
  };
  const matOpts = Object.keys(MAT).map(k => [k, MAT[k].n]);

  SDK.registerWidget('shaftLoads', function (el) {
    ui.header(el, '軸的負載圖：剪力 V、彎矩 M、扭矩 T', '軸由兩個軸承 A、B 支撐，齒輪在位置 a 施加徑向力。拖動齒輪位置（可超出 B 成為懸臂），看彎矩圖與最大應力在哪裡。');
    const svg = ui.svg(el, 760, 420), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { L: 80, a: 40, F: 1500, T: 65, d: 20, di: 0, mat: '4130' };
    ui.slider(c, { label: '軸承跨距 L', min: 30, max: 150, value: 80, unit: 'mm', onInput: v => { P.L = v; draw(); } });
    ui.slider(c, { label: '徑向力位置 a', min: 0, max: 200, value: 40, unit: 'mm', onInput: v => { P.a = v; draw(); } });
    ui.slider(c, { label: '徑向力 F（齒輪分離力＋壓塊）', min: 0, max: 5000, step: 50, value: 1500, unit: 'N', onInput: v => { P.F = v; draw(); } });
    ui.slider(c, { label: '扭矩 T', min: 0, max: 150, value: 65, unit: 'N·m', onInput: v => { P.T = v; draw(); } });
    ui.slider(c, { label: '軸外徑 d', min: 10, max: 40, value: 20, unit: 'mm', onInput: v => { P.d = v; draw(); } });
    ui.slider(c, { label: '軸內徑 di（0=實心）', min: 0, max: 34, value: 0, unit: 'mm', onInput: v => { P.di = v; draw(); } });
    ui.select(c, { label: '材料', options: matOpts, value: '4130', onChange: v => { P.mat = v; draw(); } });
    const rRA = ui.readout(o, '軸承反力 RA / RB'), rM = ui.readout(o, '最大彎矩 |M|'), rSb = ui.readout(o, '彎曲 σ / 扭轉 τ'), rVM = ui.readout(o, 'von Mises σ′'), rSF = ui.readout(o, '降伏安全係數');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const di = Math.min(P.di, P.d - 2);
      const L = P.L, a = P.a, F = P.F;
      const RB = F * a / L, RA = F - RB;
      const xmax = Math.max(L, a) + 10;
      const N = 200, xs = [], V = [], M = [];
      for (let i = 0; i <= N; i++) {
        const x = xmax * i / N; xs.push(x);
        let v = RA - (x > a ? F : 0) + (x > L ? RB : 0);
        let m = RA * x - (x > a ? F * (x - a) : 0) + (x > L ? RB * (x - L) : 0);
        V.push(v); M.push(m / 1000); // N·m
      }
      const Mmax = Math.max(...M.map(Math.abs)), iM = M.map(Math.abs).indexOf(Mmax), xM = xs[iM];
      const sb = S.bendingStress(Mmax, P.d, di), tau = S.torsionStress(P.T, P.d, di), vm = S.vonMises(sb, tau), SF = MAT[P.mat].Sy / vm;
      const ox = 60, W = 640, X = x => ox + x / xmax * W;
      // 軸示意
      const y0 = 60;
      ui.s('rect', { x: X(0) - 10, y: y0 - 8, width: X(xmax) - X(0) + 10, height: 16, rx: 3, fill: ui.c('metal2'), stroke: ui.c('metaldark') }, g);
      [[0, 'A'], [L, 'B']].forEach(([x, n]) => {
        ui.s('path', { d: `M${X(x)},${y0 + 8} l-12,22 h24 z`, fill: ui.c('accent') }, g);
        ui.s('text', { x: X(x), y: y0 + 46, 'text-anchor': 'middle', 'font-size': 13, fill: ui.c('accent') }, g, '軸承 ' + n);
      });
      ui.s('rect', { x: X(a) - 10, y: y0 - 26, width: 20, height: 52, fill: ui.c('accent2'), opacity: .6 }, g);
      ui.arrow(g, X(a), y0 - 56, X(a), y0 - 28, ui.c('warn'), 3);
      ui.s('text', { x: X(a) + 8, y: y0 - 42, 'font-size': 12, fill: ui.c('warn') }, g, 'F');
      // V 與 M 圖
      const plot = (arr, top, h, col, label, unit) => {
        const mx = Math.max(1e-9, ...arr.map(Math.abs));
        ui.s('line', { x1: ox, y1: top + h / 2, x2: ox + W, y2: top + h / 2, stroke: ui.c('line') }, g);
        const pts = arr.map((v, i) => [X(xs[i]), top + h / 2 - v / mx * h / 2]);
        ui.s('path', { d: ui.path([[X(0), top + h / 2], ...pts, [X(xmax), top + h / 2]]) + 'Z', fill: col, opacity: .25 }, g);
        ui.s('path', { d: ui.path(pts), fill: 'none', stroke: col, 'stroke-width': 2 }, g);
        ui.s('text', { x: 8, y: top + h / 2 + 4, 'font-size': 13, fill: col }, g, label);
        ui.s('text', { x: ox + W, y: top + 10, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, 'max ' + mx.toFixed(unit === 'N' ? 0 : 1) + ' ' + unit);
      };
      plot(V, 120, 90, ui.c('accent'), 'V', 'N');
      plot(M, 220, 110, ui.c('accent2'), 'M', 'N·m');
      ui.s('line', { x1: X(xM), y1: 225, x2: X(xM), y2: 330, stroke: ui.c('warn'), 'stroke-dasharray': '4 3' }, g);
      ui.s('text', { x: X(xM) + 4, y: 340, 'font-size': 12, fill: ui.c('warn') }, g, '最大彎矩處');
      // 扭矩（假設由左端輸入到齒輪位置）
      const tTop = 360;
      ui.s('rect', { x: X(0), y: tTop, width: X(Math.min(a, xmax)) - X(0), height: 22, fill: ui.c('accent3'), opacity: .35 }, g);
      ui.s('text', { x: 8, y: tTop + 16, 'font-size': 13, fill: ui.c('accent3') }, g, 'T');
      ui.s('text', { x: X(Math.min(a, xmax)) + 6, y: tTop + 16, 'font-size': 12, fill: ui.c('accent3') }, g, P.T + ' N·m（輸入端到齒輪）');
      rRA.set(RA.toFixed(0) + ' / ' + RB.toFixed(0) + ' N'); rM.set(Mmax.toFixed(1) + ' N·m @ ' + xM.toFixed(0) + ' mm');
      rSb.set(sb.toFixed(0) + ' / ' + tau.toFixed(0) + ' MPa'); rVM.set(vm.toFixed(0) + ' MPa'); rSF.set(SF.toFixed(2));
      const msgs = [];
      if (a > L) msgs.push(`懸臂 ${(a - L).toFixed(0)} mm：軸承 A 反力變成反向（${RA.toFixed(0)} N），B 承受 ${RB.toFixed(0)} N，彎矩最大在軸承 B。`);
      if (SF < 2) msgs.push(`安全係數 ${SF.toFixed(2)}：這只是靜態降伏，軸肩與鍵槽的應力集中和疲勞會讓實際餘裕更小。`);
      warn.set(msgs.join(' ') || '✓ 靜態強度足夠。下一步檢查應力集中、疲勞與撓度。', !msgs.length);
    }
    draw();
  });

  SDK.registerWidget('ktCurve', function (el) {
    ui.header(el, '應力集中：軸肩圓角 r 對 Kt 的影響', '階梯軸受彎曲時，軸肩處應力 = Kt × 名義應力。圓角越小，Kt 爆增。右邊示意應力「流線」在尖角處擠在一起。');
    const svg = ui.svg(el, 760, 320), c = ui.controls(el), o = ui.outputs(el), warn = ui.warn(el);
    const P = { d: 20, Dd: 1.2, r: 1 };
    ui.slider(c, { label: '小徑 d', min: 10, max: 40, value: 20, unit: 'mm', onInput: v => { P.d = v; draw(); } });
    ui.slider(c, { label: '大徑比 D/d', min: 1.05, max: 2, step: 0.05, value: 1.2, fmt: v => v.toFixed(2), onInput: v => { P.Dd = v; draw(); } });
    ui.slider(c, { label: '圓角半徑 r', min: 0.1, max: 5, step: 0.1, value: 1, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.r = v; draw(); } });
    const rK = ui.readout(o, 'Kt（彎曲）'), rRd = ui.readout(o, 'r/d');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const ox = 50, oy = 280, W = 360, H = 240, xr = 0.3, ymin = 1, ymax = 3.2;
      const X = v => ox + v / xr * W, Y = v => oy - (v - ymin) / (ymax - ymin) * H;
      ui.s('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: ui.c('line') }, g);
      ui.s('line', { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: ui.c('line') }, g);
      [0.05, 0.1, 0.15, 0.2, 0.25, 0.3].forEach(v => ui.s('text', { x: X(v), y: oy + 16, 'text-anchor': 'middle', 'font-size': 11, fill: ui.c('muted') }, g, v));
      [1.5, 2, 2.5, 3].forEach(v => ui.s('text', { x: ox - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: ui.c('muted') }, g, v));
      ui.s('text', { x: ox + W, y: oy + 32, 'text-anchor': 'end', 'font-size': 12, fill: ui.c('muted') }, g, 'r/d');
      ui.s('text', { x: ox + 4, y: oy - H - 6, 'font-size': 12, fill: ui.c('muted') }, g, 'Kt');
      const cols = [ui.c('accent'), ui.c('accent3'), ui.c('accent4'), ui.c('accent2')];
      [1.1, 1.2, 1.5, 2].forEach((Dd, i) => {
        const pts = []; for (let q = 0.02; q <= 0.3; q += 0.005) pts.push([X(q), Y(Math.min(ymax, S.ktShoulderBending(Dd * 20, 20, q * 20)))]);
        ui.s('path', { d: ui.path(pts), fill: 'none', stroke: cols[i], 'stroke-width': 2 }, g);
        ui.s('text', { x: X(0.22), y: Y(2.9) + i * 16, 'font-size': 12, fill: cols[i] }, g, '— D/d = ' + Dd);
      });
      const q = P.r / P.d, kt = S.ktShoulderBending(P.Dd * P.d, P.d, P.r);
      ui.s('circle', { cx: X(Math.min(q, 0.3)), cy: Y(Math.min(kt, ymax)), r: 6, fill: ui.c('warn') }, g);
      // 軸肩示意與流線
      const sx = 500, sy = 160, k = 5, D = P.Dd * P.d, rr = P.r;
      const hd = P.d / 2 * k, hD = D / 2 * k, rp = rr * k;
      const prof = [[sx, sy - hD], [sx + 60, sy - hD], [sx + 60, sy - hd - rp]];
      for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2; prof.push([sx + 60 + rp - rp * Math.cos(t), sy - hd - rp + rp * Math.sin(t)]); }
      prof.push([sx + 230, sy - hd], [sx + 230, sy + hd], [sx + 60 + rp, sy + hd]);
      for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2; prof.push([sx + 60 + rp - rp * Math.sin(t), sy + hd + rp - rp * Math.cos(t)]); }
      prof.push([sx + 60, sy + hD], [sx, sy + hD]);
      ui.s('path', { d: ui.path(prof) + 'Z', fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      for (let j = 1; j <= 5; j++) {
        const f = j / 6, yL = sy - hD + f * 2 * hD, yR = sy - hd + f * 2 * hd;
        const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; const s = 1 / (1 + Math.exp(-(u - 0.33) * (14 / Math.max(0.6, rr)))); pts.push([sx + u * 230, yL + (yR - yL) * s]); }
        ui.s('path', { d: ui.path(pts), fill: 'none', stroke: ui.c('accent'), 'stroke-width': 1.2, opacity: .8 }, g);
      }
      ui.s('circle', { cx: sx + 60 + rp * 0.3, cy: sy - hd - rp * 0.3, r: 6 + Math.min(20, (kt - 1) * 12), fill: ui.c('warn'), opacity: .35 }, g);
      ui.s('text', { x: sx + 70, y: sy - hD - 12, 'font-size': 12, fill: ui.c('warn') }, g, '應力集中處');
      rK.set(kt.toFixed(2)); rRd.set(q.toFixed(3));
      warn.set(q < 0.05 ? `r/d = ${q.toFixed(3)} 太小，Kt≈${kt.toFixed(2)}。若軸承內環倒角允許，加大圓角；或用退刀槽/墊圈讓圓角可以變大（見第 6、11 章）。` : `✓ r/d = ${q.toFixed(3)}。注意：軸承的軸肩圓角必須小於軸承內環倒角，否則軸承靠不到軸肩。`, q >= 0.05);
    }
    draw();
  });

  SDK.registerWidget('twistCalc', function (el) {
    ui.header(el, '扭轉剛性與減重：實心 vs 空心', '轉向柱主要受扭轉。同樣重量下，空心管的扭轉剛性遠高於實心棒，因為材料離中心越遠，對極慣性矩貢獻越大。');
    const svg = ui.svg(el, 760, 240), c = ui.controls(el), o = ui.outputs(el);
    const P = { T: 65, L: 400, D: 22, t: 2, mat: '4130' };
    ui.slider(c, { label: '扭矩 T', min: 10, max: 150, value: 65, unit: 'N·m', onInput: v => { P.T = v; draw(); } });
    ui.slider(c, { label: '長度 L', min: 100, max: 800, step: 10, value: 400, unit: 'mm', onInput: v => { P.L = v; draw(); } });
    ui.slider(c, { label: '管外徑 D', min: 12, max: 40, value: 22, unit: 'mm', onInput: v => { P.D = v; draw(); } });
    ui.slider(c, { label: '管壁厚 t', min: 0.8, max: 6, step: 0.1, value: 2, unit: 'mm', fmt: v => v.toFixed(1), onInput: v => { P.t = v; draw(); } });
    ui.select(c, { label: '材料', options: matOpts, value: '4130', onChange: v => { P.mat = v; draw(); } });
    const rA = ui.readout(o, '空心管扭轉角'), rTau = ui.readout(o, '空心管 τmax'), rM = ui.readout(o, '空心管質量'), rS = ui.readout(o, '同質量實心棒直徑'), rAs = ui.readout(o, '實心棒扭轉角');
    const g = ui.s('g', {}, svg);
    function draw() {
      ui.clear(g);
      const M = MAT[P.mat], di = Math.max(0, P.D - 2 * P.t);
      const A = Math.PI / 4 * (P.D ** 2 - di ** 2), mass = A * P.L * M.rho / 1000; // g
      const ds = Math.sqrt(4 * A / Math.PI);
      const thH = S.twistAngleDeg(P.T, P.L, P.D, M.G, di), thS = S.twistAngleDeg(P.T, P.L, ds, M.G);
      const tau = S.torsionStress(P.T, P.D, di);
      // 截面圖
      const k = 3.2;
      ui.s('circle', { cx: 120, cy: 120, r: P.D / 2 * k, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      ui.s('circle', { cx: 120, cy: 120, r: di / 2 * k, fill: ui.c('panel2'), stroke: ui.c('metaldark') }, g);
      ui.s('circle', { cx: 290, cy: 120, r: ds / 2 * k, fill: ui.c('metal2'), stroke: ui.c('metaldark'), 'stroke-width': 2 }, g);
      ui.s('text', { x: 120, y: 225, 'text-anchor': 'middle', 'font-size': 12 }, g, '空心管 Ø' + P.D + '×' + P.t.toFixed(1));
      ui.s('text', { x: 290, y: 225, 'text-anchor': 'middle', 'font-size': 12 }, g, '同質量實心 Ø' + ds.toFixed(1));
      // 扭轉角長條
      const mx = Math.max(thH, thS, 0.5) * 1.1, bx = 420, bw = 300;
      ui.s('text', { x: bx, y: 60, 'font-size': 13, 'font-weight': 700 }, g, '扭轉角（越小越剛）');
      ui.s('rect', { x: bx, y: 74, width: bw * thH / mx, height: 26, fill: ui.c('accent'), rx: 3 }, g);
      ui.s('text', { x: bx + 6, y: 92, 'font-size': 12, fill: '#fff' }, g, '空心 ' + thH.toFixed(2) + '°');
      ui.s('rect', { x: bx, y: 110, width: bw * thS / mx, height: 26, fill: ui.c('accent2'), rx: 3 }, g);
      ui.s('text', { x: bx + 6, y: 128, 'font-size': 12, fill: '#fff' }, g, '實心 ' + thS.toFixed(2) + '°');
      ui.s('text', { x: bx, y: 170, 'font-size': 12, fill: ui.c('muted') }, g, '剛性比 = ' + (thS / thH).toFixed(2) + ' 倍（同質量）');
      rA.set(thH.toFixed(2) + '°'); rTau.set(tau.toFixed(0) + ' MPa（SF ' + (M.Sy / Math.sqrt(3) / tau).toFixed(2) + '）'); rM.set(mass.toFixed(0) + ' g'); rS.set('Ø' + ds.toFixed(1) + ' mm'); rAs.set(thS.toFixed(2) + '°');
    }
    draw();
  });
})();
