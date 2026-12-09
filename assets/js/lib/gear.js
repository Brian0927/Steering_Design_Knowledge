// 齒輪幾何與強度（純函式）。單位：mm、N、MPa、度。
// 來源：Shigley's Mechanical Engineering Design 11e Ch.13–14；ISO 21771（幾何）；KHK 齒輪技術資料。
(function (root) {
  const rad = d => d * Math.PI / 180;
  const inv = a => Math.tan(a) - a; // 漸開線函數 inv α = tan α − α

  /** 漸開線上一點（展開角 t, rad），起點在基圓 (rb, 0) */
  function involutePoint(rb, t) {
    return [rb * (Math.cos(t) + t * Math.sin(t)), rb * (Math.sin(t) - t * Math.cos(t))];
  }
  /** 標準全齒深齒輪幾何（ha = m(1+x), hf = m(1.25−x)） */
  function gearGeometry({ m, z, alphaDeg = 20, x = 0 }) {
    const a = rad(alphaDeg), d = m * z;
    return { d, db: d * Math.cos(a), da: d + 2 * m * (1 + x), df: d - 2 * m * (1.25 - x), p: Math.PI * m, pb: Math.PI * m * Math.cos(a) };
  }
  /** 標準齒條刀具不發生根切的最少齒數 z_min = 2/sin²α（理論值） */
  function minTeethNoUndercut(alphaDeg) { return 2 / Math.sin(rad(alphaDeg)) ** 2; }
  /** 嚙合壓力角（含變位），以牛頓法解 inv α' */
  function workingPressureAngle(z1, z2, alphaDeg, x1, x2) {
    const a = rad(alphaDeg), target = inv(a) + 2 * Math.tan(a) * (x1 + x2) / (z1 + z2);
    let w = a;
    for (let i = 0; i < 50; i++) w -= (inv(w) - target) / (Math.tan(w) ** 2);
    return w;
  }
  /** 外齒輪對的正面接觸比 εα */
  function contactRatio({ m, z1, z2, alphaDeg = 20, x1 = 0, x2 = 0 }) {
    const a = rad(alphaDeg), aw = workingPressureAngle(z1, z2, alphaDeg, x1, x2);
    const g1 = gearGeometry({ m, z: z1, alphaDeg, x: x1 }), g2 = gearGeometry({ m, z: z2, alphaDeg, x: x2 });
    const cd = m * (z1 + z2) / 2 * Math.cos(a) / Math.cos(aw);
    const len = Math.sqrt((g1.da / 2) ** 2 - (g1.db / 2) ** 2) + Math.sqrt((g2.da / 2) ** 2 - (g2.db / 2) ** 2) - cd * Math.sin(aw);
    return len / g1.pb;
  }
  /** 小齒輪與齒條的接觸比（齒條齒冠 = m） */
  function rackContactRatio({ m, z, alphaDeg = 20, x = 0 }) {
    const a = rad(alphaDeg), g = gearGeometry({ m, z, alphaDeg, x });
    const pin = Math.sqrt((g.da / 2) ** 2 - (g.db / 2) ** 2) - (g.d / 2) * Math.sin(a);
    const rack = (m - x * m) / Math.sin(a);
    return (pin + rack) / g.pb;
  }
  // Lewis 齒形因數 Y，20° 全齒深（Shigley Table 14–2）；Infinity = 齒條
  const YT = [[12, .245], [13, .261], [14, .277], [15, .290], [16, .296], [17, .303], [18, .309], [19, .314], [20, .322], [21, .328], [22, .331], [24, .337], [26, .346], [28, .353], [30, .359], [34, .371], [38, .384], [43, .397], [50, .409], [60, .422], [75, .435], [100, .447], [150, .460], [300, .472], [400, .480]];
  function lewisY(z) {
    if (z === Infinity) return 0.485;
    if (!(z >= 12)) throw new RangeError('Lewis Y 表只涵蓋 z ≥ 12');
    if (z >= 400) return 0.480 + (0.485 - 0.480) * (1 - 400 / z);
    for (let i = 1; i < YT.length; i++) if (z <= YT[i][0]) {
      const [z0, y0] = YT[i - 1], [z1, y1] = YT[i];
      return +(y0 + (y1 - y0) * (z - z0) / (z1 - z0)).toFixed(6);
    }
  }
  /** Lewis 齒根彎曲應力 σ = Ft/(b·m·Y)（未含動態、尺寸等修正係數） */
  function lewisStress({ Ft, b, m, Y }) { return Ft / (b * m * Y); }
  /** 赫茲接觸應力（正齒輪，節點處；Shigley Eq. 14-14 形式）。u = z2/z1，齒條用 Infinity */
  function hertzContactStress({ Ft, b, d1, u = 1, alphaDeg = 20, E1 = 206000, E2 = 206000, nu1 = 0.3, nu2 = 0.3 }) {
    const a = rad(alphaDeg), r1 = d1 * Math.sin(a) / 2;
    const curv = 1 / r1 + (u === Infinity ? 0 : 1 / (r1 * u));
    const Cp2 = 1 / (Math.PI * ((1 - nu1 ** 2) / E1 + (1 - nu2 ** 2) / E2));
    return Math.sqrt(Cp2 * Ft * curv / (b * Math.cos(a)));
  }
  /** 跨齒距 W（跨 k 齒量測），外齒輪：W = m cosα [π(k−0.5) + z invα] + 2xm sinα */
  function spanMeasurement({ m, z, alphaDeg = 20, x = 0 }) {
    const a = rad(alphaDeg);
    const k = Math.max(2, Math.round(z * alphaDeg / 180 + 0.5));
    return { k, W: m * Math.cos(a) * (Math.PI * (k - 0.5) + z * inv(a)) + 2 * x * m * Math.sin(a) };
  }
  /** AGMA 通體硬化鋼 Grade 1 容許應力（Shigley Fig. 14-2、14-5）：St 彎曲、Sc 接觸，MPa；10⁷ 次、99% 可靠度 */
  function agmaAllowable(HB) { return { St: 0.533 * HB + 88.3, Sc: 2.22 * HB + 200 }; }
  const M = { spanMeasurement, agmaAllowable, involutePoint, gearGeometry, minTeethNoUndercut, workingPressureAngle, contactRatio, rackContactRatio, lewisY, lewisStress, hertzContactStress, inv };
  (root.SDK = root.SDK || {}).gear = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
