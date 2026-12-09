// 轉向幾何（純函式）。角度用度，長度 mm。
(function (root) {
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  /** 方向盤轉 wheelDeg 時齒條行程 = 小齒輪節圓周長 × 圈數 = π m z · θ/360（小齒輪與方向盤 1:1） */
  function rackTravel(m, z, wheelDeg) { return Math.PI * m * z * wheelDeg / 360; }
  /** 理想 Ackermann：cot δo − cot δi = t/L */
  function ackermannInner(outerDeg, wheelbase, track) {
    if (outerDeg === 0) return 0;
    return deg(Math.atan(1 / (1 / Math.tan(rad(outerDeg)) - track / wheelbase)));
  }
  /** 節圓上的圓周背隙 j（mm）在小齒輪軸上造成的角度間隙 = j/(d/2) */
  function freePlayDeg(backlashMm, pinionPitchDiam) { return deg(backlashMm / (pinionPitchDiam / 2)); }
  /** 轉彎中心到後軸中心的半徑：外側輪距轉彎中心 L/tan δo，後軸中心再往內 t/2 */
  function turnRadius(outerDeg, wheelbase, track) { return wheelbase / Math.tan(rad(outerDeg)) - track / 2; }
  /** 串聯彈簧總剛性 1/k = Σ 1/ki */
  function seriesStiffness(ks) { return 1 / ks.reduce((a, k) => a + 1 / k, 0); }
  const M = { seriesStiffness, rackTravel, ackermannInner, freePlayDeg, turnRadius };
  (root.SDK = root.SDK || {}).steer = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
