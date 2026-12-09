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
  const M = { torqueFromPreload, preloadFromTorque, stressArea, proofLoad, jointLoadShare };
  (root.SDK = root.SDK || {}).bolt = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
