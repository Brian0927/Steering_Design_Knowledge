// 共用：產生漸開線齒輪輪廓（SVG path），供第 2–4 章使用
(function () {
  const G = SDK.gear;
  /** 回傳齒輪外形點列（齒輪中心為原點，第 0 齒中心在角度 0） */
  SDK.gearOutline = function ({ m, z, alphaDeg = 20, x = 0, steps = 8 }) {
    const a = alphaDeg * Math.PI / 180, g = G.gearGeometry({ m, z, alphaDeg, x });
    const r = g.d / 2, rb = g.db / 2, ra = g.da / 2, rf = g.df / 2;
    const s = Math.PI * m / 2 + 2 * x * m * Math.tan(a); // 節圓齒厚
    const half = r0 => { const ar = Math.acos(Math.min(1, rb / r0)); return s / (2 * r) + G.inv(a) - G.inv(ar); };
    const rs = Math.max(rb, rf);
    const pts = [], pitchA = 2 * Math.PI / z;
    for (let i = 0; i < z; i++) {
      const c = i * pitchA;
      const flank = [];
      for (let k = 0; k <= steps; k++) { const rr = rs + (ra - rs) * k / steps; flank.push([rr, half(rr)]); }
      const hs = half(rs), ha = Math.max(0, half(ra));
      // 齒根圓弧（上一個齒的右側到這個齒的左側）
      const prevRight = c - pitchA + hs, thisLeft = c - hs;
      for (let k = 0; k <= 3; k++) { const t = prevRight + (thisLeft - prevRight) * k / 3; pts.push([rf * Math.cos(t), rf * Math.sin(t)]); }
      if (rs > rf) pts.push([rs * Math.cos(c - hs), rs * Math.sin(c - hs)]);
      flank.forEach(([rr, h]) => pts.push([rr * Math.cos(c - Math.max(0, h)), rr * Math.sin(c - Math.max(0, h))]));
      for (let k = 1; k < 3; k++) { const t = c - ha + 2 * ha * k / 3; pts.push([ra * Math.cos(t), ra * Math.sin(t)]); }
      flank.slice().reverse().forEach(([rr, h]) => pts.push([rr * Math.cos(c + Math.max(0, h)), rr * Math.sin(c + Math.max(0, h))]));
      if (rs > rf) pts.push([rf * Math.cos(c + hs), rf * Math.sin(c + hs)]);
    }
    return { pts, r, rb, ra, rf, s, pointed: half(ra) <= 0 };
  };
  SDK.ptsToPath = (pts, sc, cx, cy) => pts.map((p, i) => (i ? 'L' : 'M') + (cx + p[0] * sc).toFixed(2) + ',' + (cy - p[1] * sc).toFixed(2)).join('') + 'Z';
})();
