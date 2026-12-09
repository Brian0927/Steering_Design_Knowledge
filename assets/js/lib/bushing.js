// 襯套壓入：Lamé 厚壁圓筒干涉配合。單位：mm、MPa。
// a：襯套內半徑、b：接觸半徑、c：殼體外半徑；delta：直徑干涉量。
(function (root) {
  /** 回傳接觸壓力 p [MPa] 與襯套內徑縮小量 idClose [mm]（Shigley 式 3-56、3-50） */
  function pressFit({ a, b, c, delta, Ei, nui, Eo, nuo }) {
    if (!(a > 0 && b > a && c > b)) throw new RangeError('需 0 < a < b < c');
    const den = b / Eo * ((c * c + b * b) / (c * c - b * b) + nuo) + b / Ei * ((b * b + a * a) / (b * b - a * a) - nui);
    const p = (delta / 2) / den;
    const idClose = 2 * (2 * p * b * b * a / (Ei * (b * b - a * a)));
    return { p, idClose };
  }
  const M = { pressFit };
  (root.SDK = root.SDK || {}).bushing = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
