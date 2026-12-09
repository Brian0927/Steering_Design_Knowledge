// ISO 286-1/-2 公差與配合（0 < D ≤ 500 mm，IT4–IT11）。輸出單位 µm。
// 區間上界含（例：Ø10 屬於 6–10 區間）。表值取自 ISO 286-2:2010。
(function (root) {
  const R = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
  const IT = {
    4: [3, 4, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20],
    5: [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
    6: [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
    7: [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
    8: [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
    9: [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
    10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
    11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400],
  };
  // 軸的上偏差 es（e f g h）
  const ES = { e: [-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -125, -135], f: [-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68], g: [-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20], h: Array(13).fill(0) };
  // 軸的下偏差 ei（k m n p）；k 只在 IT4–IT7 為正，其餘為 0
  const EI = { k: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5], m: [2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23], n: [4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40], p: [6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68] };
  // r、s 在 50 mm 以上分更細的區間
  const RF = [3, 6, 10, 18, 30, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];
  const EIF = { r: [10, 15, 19, 23, 28, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132], s: [14, 19, 23, 28, 35, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252] };
  const idx = (D, arr) => { if (!(D > 0 && D <= 500)) throw new RangeError('ISO 286 本工具只涵蓋 0 < D ≤ 500 mm'); return arr.findIndex(u => D <= u); };
  function itTolerance(D, grade) {
    if (!IT[grade] || grade < 4) throw new RangeError('只支援 IT4–IT11');
    return IT[grade][idx(D, R)];
  }
  function shaftDev(D, l, g) {
    const t = itTolerance(D, g), i = idx(D, R);
    if (ES[l]) return { upper: ES[l][i], lower: ES[l][i] - t };
    if (l === 'js') { const h = (t % 2 ? t - 1 : t) / 2; return { upper: h, lower: -h }; }
    let ei;
    if (l === 'k') ei = g >= 4 && g <= 7 ? EI.k[i] : 0;
    else if (EI[l]) ei = EI[l][i];
    else if (EIF[l]) ei = EIF[l][idx(D, RF)];
    else throw new RangeError('不支援的軸偏差代號 ' + l);
    return { upper: ei + t, lower: ei };
  }
  function holeDev(D, L, g) {
    const t = itTolerance(D, g), i = idx(D, R), l = L.toLowerCase();
    if (ES[l]) { const EIh = -ES[l][i] + 0; /* +0 避免 -0 */ return { upper: EIh + t, lower: EIh }; }
    if (l === 'js') { const h = (t % 2 ? t - 1 : t) / 2; return { upper: h, lower: -h }; }
    if (!(l in EI)) throw new RangeError('不支援的孔偏差代號 ' + L);
    // Δ = IT_n − IT_(n−1)，D ≤ 3 時 Δ = 0
    const delta = D <= 3 ? 0 : t - itTolerance(D, g - 1);
    let es;
    if (l === 'k') es = g <= 8 ? -EI.k[i] + delta : 0;
    else if (l === 'm' || l === 'n') es = g <= 8 ? -EI[l][i] + delta : (l === 'm' ? -EI.m[i] : 0);
    else es = g <= 7 ? -EI.p[i] + delta : -EI.p[i];
    return { upper: es, lower: es - t };
  }
  /** deviation(D, "H7"|"g6"|...) → {upper, lower} µm；大寫=孔、小寫=軸 */
  function deviation(D, code) {
    const m = /^([A-Za-z]{1,2})(\d{1,2})$/.exec(code || '');
    if (!m) throw new RangeError('代號格式錯誤：' + code);
    const g = +m[2];
    if (g < 5 || g > 11) throw new RangeError('只支援 IT5–IT11');
    const L = m[1];
    if (L === L.toUpperCase()) { if (!/^(E|F|G|H|JS|K|M|N|P)$/.test(L)) throw new RangeError('不支援的孔代號 ' + L); return holeDev(D, L, g); }
    if (!/^(e|f|g|h|js|k|m|n|p|r|s)$/.test(L)) throw new RangeError('不支援的軸代號 ' + L);
    return shaftDev(D, L, g);
  }
  /** 配合：間隙 = 孔 − 軸（正=間隙、負=干涉），µm */
  function fit(D, holeCode, shaftCode) {
    const h = deviation(D, holeCode), s = deviation(D, shaftCode);
    const maxC = h.upper - s.lower, minC = h.lower - s.upper;
    return { maxClearance: maxC, minClearance: minC, type: minC >= 0 ? 'clearance' : maxC <= 0 ? 'interference' : 'transition' };
  }
  /** 溫度變化 ΔT 時，外件（座孔）相對內件（環）多膨脹的直徑量 [mm] */
  function thermalFitChange(D, alphaOuter, alphaInner, dT) { return D * (alphaOuter - alphaInner) * dT; }
  /** 製程能力 Cp、Cpk */
  function capability({ mu, sigma, lsl, usl }) { return { cp: (usl - lsl) / (6 * sigma), cpk: Math.min(usl - mu, mu - lsl) / (3 * sigma) }; }
  /** 最大實體條件的額外公差：孔越大（軸越小）離 MMC 越遠，可用位置公差越大 */
  function mmcBonus({ tol, mmcSize, actual, isHole }) { return tol + Math.max(0, isHole ? actual - mmcSize : mmcSize - actual); }
  const M = { thermalFitChange, capability, mmcBonus, itTolerance, deviation, fit, RANGES: R };
  (root.SDK = root.SDK || {}).fits = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
