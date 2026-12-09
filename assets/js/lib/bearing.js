// 軸承基本額定壽命（ISO 281）。C、P 同單位（kN 或 N）。p = 3 球軸承、10/3 滾子軸承。
(function (root) {
  function l10Revs(C, P, p = 3) {
    if (!(C > 0) || !(P > 0)) throw new RangeError('C 與 P 必須為正值');
    return Math.pow(C / P, p) * 1e6;
  }
  function l10Hours(C, P, rpm, p = 3) { return l10Revs(C, P, p) / (60 * rpm); }
  function equivalentLoad({ Fr, Fa, X, Y }) { return X * Fr + Y * Fa; }
  const M = { l10Revs, l10Hours, equivalentLoad };
  (root.SDK = root.SDK || {}).bearing = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
