// 材料資料與 Ashby 材料指標。ρ [g/cm³]、σy、UTS [MPa]、E [GPa]。
// 數值為典型值（MatWeb、JIS、ASM Handbook），實際以材料證明書為準。
(function (root) {
  const DATA = [
    { id: 'al6061', n: '鋁 6061-T6', rho: 2.70, sy: 276, uts: 310, E: 68.9, cls: 'al', iso: true },
    { id: 'al7075', n: '鋁 7075-T6', rho: 2.81, sy: 503, uts: 572, E: 71.7, cls: 'al', iso: true },
    { id: 's45c', n: '碳鋼 S45C（正常化）', rho: 7.85, sy: 345, uts: 570, E: 205, cls: 'steel', iso: true },
    { id: '4130', n: '鉻鉬鋼 4130（正常化）', rho: 7.85, sy: 460, uts: 670, E: 205, cls: 'steel', iso: true },
    { id: 'scm440', n: '鉻鉬鋼 SCM440（調質）', rho: 7.85, sy: 835, uts: 980, E: 205, cls: 'steel', iso: true },
    { id: '174ph', n: '不鏽鋼 17-4PH H900', rho: 7.80, sy: 1170, uts: 1310, E: 196, cls: 'steel', iso: true },
    { id: 'ti64', n: '鈦 Ti-6Al-4V', rho: 4.43, sy: 880, uts: 950, E: 113.8, cls: 'ti', iso: true },
    { id: 'cfrp', n: '碳纖維 CFRP（準等向疊層）', rho: 1.55, sy: 600, uts: 600, E: 60, cls: 'comp', iso: false },
    { id: 'pom', n: '工程塑膠 POM', rho: 1.41, sy: 65, uts: 70, E: 2.8, cls: 'poly', iso: true },
    { id: 'pla', n: 'FDM 列印 PLA（層間方向）', rho: 1.24, sy: 25, uts: 30, E: 3.0, cls: 'poly', iso: false },
  ];
  const MODES = {
    tension: m => m.sy / m.rho,
    beamStrength: m => Math.pow(m.sy, 2 / 3) / m.rho,
    stiffness: m => m.E / m.rho,
    beamStiffness: m => Math.sqrt(m.E) / m.rho,
  };
  function get(id) { return DATA.find(m => m.id === id); }
  /** Ashby 材料指標：越大越輕 */
  function index(m, mode) { const f = MODES[mode]; if (!f) throw new RangeError('未知模式 ' + mode); return f(m); }
  /** 同一設計需求下，材料 a 相對材料 b 的質量比 */
  function relativeMass(a, b, mode) { return index(b, mode) / index(a, mode); }
  const M = { DATA, MODES: Object.keys(MODES), get, index, relativeMass };
  (root.SDK = root.SDK || {}).materials = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
