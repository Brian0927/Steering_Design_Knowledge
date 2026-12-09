// 軸的應力與變形（純函式）。單位：T、M 用 N·m；長度 mm；應力、G 用 MPa。
// 來源：Hibbeler, Mechanics of Materials；Shigley Ch.7；Kt 曲線擬合見 Norton, Machine Design, Fig. 4-36（Peterson 資料）。
(function (root) {
  const J = (d, di) => Math.PI * (d ** 4 - di ** 4) / 32;
  function torsionStress(T, d, di = 0) { return T * 1000 * (d / 2) / J(d, di); }
  function bendingStress(M, d, di = 0) { return M * 1000 * (d / 2) / (J(d, di) / 2); }
  function vonMises(sigma, tau) { return Math.sqrt(sigma ** 2 + 3 * tau ** 2); }
  function twistAngleDeg(T, L, d, G, di = 0) { return T * 1000 * L / (G * J(d, di)) * 180 / Math.PI; }
  // 階梯軸彎曲 Kt ≈ A (r/d)^b，依 D/d 內插 A、b
  const KT = [[1.01, .91938, -.17032], [1.02, .96048, -.17711], [1.03, .98061, -.18381], [1.05, .98137, -.19653], [1.07, .97527, -.20958], [1.10, .95120, -.23757], [1.20, .97098, -.21796], [1.50, .93836, -.25759], [2.00, .90879, -.28598], [3.00, .89334, -.30860], [6.00, .87868, -.33243]];
  function ktShoulderBending(D, d, r) {
    const q = Math.min(6, Math.max(1.01, D / d));
    let A, b;
    for (let i = 1; i < KT.length; i++) if (q <= KT[i][0]) {
      const f = (q - KT[i - 1][0]) / (KT[i][0] - KT[i - 1][0]);
      A = KT[i - 1][1] + f * (KT[i][1] - KT[i - 1][1]); b = KT[i - 1][2] + f * (KT[i][2] - KT[i - 1][2]); break;
    }
    return Math.max(1, A * Math.pow(r / d, b));
  }
  const M = { torsionStress, bendingStress, vonMises, twistAngleDeg, ktShoulderBending };
  (root.SDK = root.SDK || {}).shaft = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
