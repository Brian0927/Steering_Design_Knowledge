// 螺栓：扭矩—預緊力、應力面積、保證負荷（ISO 898-1）、接合負載分擔。單位：N、mm、N·m。
(function (root) {
  function torqueFromPreload(F, d, K = 0.2) { return K * F * d / 1000; }
  function preloadFromTorque(T, d, K = 0.2) { return T * 1000 / (K * d); }
  /** ISO 898-1 應力面積 As = π/4 (d − 0.9382P)² */
  function stressArea(d, P) { return Math.PI / 4 * (d - 0.9382 * P) ** 2; }
  /** 保證負荷 = As × 保證應力 Sp；8.8：d ≤ 16 為 580 MPa、d > 16 為 600 MPa */
  function proofLoad(d, P, grade) {
    const Sp = { '8.8': d <= 16 ? 580 : 600, '10.9': 830, '12.9': 970 }[grade];
    if (!Sp) throw new RangeError('只支援 8.8、10.9、12.9');
    return stressArea(d, P) * Sp;
  }
  /** 外力由螺栓分擔的比例 C = kb/(kb+kc) */
  function jointLoadShare(kb, kc) { return kb / (kb + kc); }
  /** ISO 68-1 / ISO 724 基本牙型：H = 0.866P，節徑 d2 = d − 0.6495P，外螺紋小徑 d3 = d − 1.2269P */
  function threadDims(d, P) { return { H: Math.sqrt(3) / 2 * P, d2: d - 0.649519 * P, d3: d - 1.226869 * P, d1: d - 1.082532 * P }; }
  /** 外力 P 下的螺栓力 Fb 與被夾件壓力 Fm（C = 螺栓剛性比）；P ≥ Fi/(1−C) 時接合面分離 */
  function jointLoads(Fi, P, C) {
    const Psep = Fi / (1 - C);
    if (P >= Psep) return { Fb: P, Fm: 0, Psep, separated: true };
    return { Fb: Fi + C * P, Fm: Fi - (1 - C) * P, Psep, separated: false };
  }
  /** 座面壓力 p = F / [π/4 (dw² − dh²)]，dw 接觸外徑、dh 孔徑 [mm] → MPa */
  function bearingPressure(F, dw, dh) { return F / (Math.PI / 4 * (dw * dw - dh * dh)); }
  const M = { bearingPressure, threadDims, jointLoads, torqueFromPreload, preloadFromTorque, stressArea, proofLoad, jointLoadShare };
  (root.SDK = root.SDK || {}).bolt = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
