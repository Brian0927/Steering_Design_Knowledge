// 計算函式庫單元測試：數值取自標準表格或手算（見各註解）
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
global.window = globalThis;
const L = n => require(path.join(__dirname, '../assets/js/lib', n + '.js'));
const bushing = L('bushing'), materials = L('materials');
const gear = L('gear'), fits = L('fits'), shaft = L('shaft'), bearing = L('bearing'), bolt = L('bolt'), steer = L('steer');
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} got ${a}, expected ${b}±${tol}`);

// ---- gear ----
test('gearGeometry m=2 z=20 α=20°', () => {
  const g = gear.gearGeometry({ m: 2, z: 20 });
  near(g.d, 40, 1e-9, 'd'); near(g.db, 37.588, 1e-3, 'db'); near(g.da, 44, 1e-9, 'da'); near(g.df, 35, 1e-9, 'df');
  near(g.p, 6.2832, 1e-4, 'p'); near(g.pb, 5.9043, 1e-4, 'pb');
});
test('gearGeometry with profile shift x=0.5 enlarges da and df by 2xm', () => {
  const g = gear.gearGeometry({ m: 2, z: 12, x: 0.5 });
  near(g.da, 24 + 4 + 2, 1e-9); near(g.df, 24 - 5 + 2, 1e-9);
});
test('involutePoint starts on base circle and has radius rb*sqrt(1+t^2)', () => {
  const [x0, y0] = gear.involutePoint(10, 0); near(x0, 10, 1e-12); near(y0, 0, 1e-12);
  const [x, y] = gear.involutePoint(10, 0.5); near(Math.hypot(x, y), 10 * Math.sqrt(1.25), 1e-9);
});
test('minTeethNoUndercut(20) = 2/sin²20° ≈ 17.1', () => near(gear.minTeethNoUndercut(20), 17.097, 1e-3));
test('minTeethNoUndercut(14.5) ≈ 31.9', () => near(gear.minTeethNoUndercut(14.5), 31.9, 0.05));
test('contactRatio 20/20 teeth m=2 ≈ 1.557', () => near(gear.contactRatio({ m: 2, z1: 20, z2: 20, alphaDeg: 20 }), 1.557, 2e-3));
test('rackContactRatio z=20 m=2 ≈ 1.769', () => near(gear.rackContactRatio({ m: 2, z: 20, alphaDeg: 20 }), 1.769, 2e-3));
test('lewisY table and interpolation', () => {
  near(gear.lewisY(20), 0.322, 1e-9); near(gear.lewisY(23), 0.334, 1e-9); near(gear.lewisY(Infinity), 0.485, 1e-9);
  assert.throws(() => gear.lewisY(10), RangeError);
});
test('lewisStress Ft=1000 b=10 m=2 Y=0.322 → 155.28 MPa', () => near(gear.lewisStress({ Ft: 1000, b: 10, m: 2, Y: 0.322 }), 155.28, 0.01));
test('hertzContactStress steel pair d1=40 u=1 → 1059 MPa', () =>
  near(gear.hertzContactStress({ Ft: 1000, b: 10, d1: 40, u: 1, alphaDeg: 20, E1: 206000, E2: 206000, nu1: 0.3, nu2: 0.3 }), 1058.6, 1));
test('hertzContactStress against rack (u=Infinity) is lower than u=1', () => {
  const o = { Ft: 1000, b: 10, d1: 40, alphaDeg: 20, E1: 206000, E2: 206000, nu1: 0.3, nu2: 0.3 };
  assert.ok(gear.hertzContactStress({ ...o, u: Infinity }) < gear.hertzContactStress({ ...o, u: 1 }));
});

// ---- fits (ISO 286-2 表值, µm) ----
const dev = (D, c, up, lo) => assert.deepStrictEqual(fits.deviation(D, c), { upper: up, lower: lo }, `${c} Ø${D}`);
test('ISO 286 hole/shaft deviations Ø20', () => {
  dev(20, 'H7', 21, 0); dev(20, 'g6', -7, -20); dev(20, 'k6', 15, 2); dev(20, 'p6', 35, 22); dev(20, 'h6', 0, -13);
  dev(20, 'f7', -20, -41); dev(20, 'G7', 28, 7); dev(20, 'K7', 6, -15); dev(20, 'M7', 0, -21); dev(20, 'N7', -7, -28); dev(20, 'P7', -14, -35);
  dev(20, 'js6', 6, -6); dev(20, 'm6', 21, 8); dev(20, 'n6', 28, 15); dev(20, 's6', 48, 35); dev(20, 'r6', 41, 28);
});
test('ISO 286 range boundaries are upper-inclusive', () => { dev(35, 'H7', 25, 0); dev(10, 'H7', 15, 0); dev(10.01, 'H7', 18, 0); dev(3, 'H7', 10, 0); });
test('ISO 286 larger sizes', () => { dev(100, 'H7', 35, 0); dev(100, 'g6', -12, -34); dev(150, 'r6', 90, 65); dev(480, 'h6', 0, -40); });
test('itTolerance', () => { assert.strictEqual(fits.itTolerance(20, 7), 21); assert.strictEqual(fits.itTolerance(20, 11), 130); });
test('fit H7/g6 Ø20 is clearance 7..41 µm', () => assert.deepStrictEqual(fits.fit(20, 'H7', 'g6'), { maxClearance: 41, minClearance: 7, type: 'clearance' }));
test('fit H7/k6 Ø20 is transition', () => assert.strictEqual(fits.fit(20, 'H7', 'k6').type, 'transition'));
test('fit H7/p6 Ø20 is interference', () => { const f = fits.fit(20, 'H7', 'p6'); assert.strictEqual(f.type, 'interference'); assert.strictEqual(f.maxClearance, -1); assert.strictEqual(f.minClearance, -35); });
test('fits rejects out-of-range sizes and bad codes', () => {
  assert.throws(() => fits.deviation(600, 'H7'), RangeError); assert.throws(() => fits.deviation(0, 'H7'), RangeError);
  assert.throws(() => fits.deviation(20, 'H3'), RangeError); assert.throws(() => fits.deviation(20, 'Z7'), RangeError);
});

// ---- shaft ----
test('torsionStress T=50 N·m d=20 → 31.83 MPa', () => near(shaft.torsionStress(50, 20), 31.83, 0.01));
test('hollow shaft torsion is higher than solid of same OD', () => assert.ok(shaft.torsionStress(50, 20, 14) > 31.83));
test('bendingStress M=50 N·m d=20 → 63.66 MPa', () => near(shaft.bendingStress(50, 20), 63.66, 0.01));
test('vonMises(100,50) = 132.29', () => near(shaft.vonMises(100, 50), 132.29, 0.01));
test('twistAngleDeg T=50 L=500 d=20 G=79300 → 1.15°', () => near(shaft.twistAngleDeg(50, 500, 20, 79300), 1.150, 0.002));
test('ktShoulderBending D/d=1.2 r/d=0.1 ≈ 1.60, larger fillet lowers Kt', () => {
  near(shaft.ktShoulderBending(24, 20, 2), 1.604, 0.01);
  assert.ok(shaft.ktShoulderBending(24, 20, 4) < shaft.ktShoulderBending(24, 20, 1));
  assert.ok(shaft.ktShoulderBending(20.1, 20, 20) >= 1);
});

// ---- bearing ----
test('l10Revs(10,2) = 125e6 rev', () => near(bearing.l10Revs(10, 2), 125e6, 1));
test('roller exponent 10/3', () => near(bearing.l10Revs(10, 2, 10 / 3), Math.pow(5, 10 / 3) * 1e6, 1));
test('l10Hours(10,2,100rpm)', () => near(bearing.l10Hours(10, 2, 100), 125e6 / 6000, 1e-6));
test('equivalentLoad X=0.56 Y=1.5', () => near(bearing.equivalentLoad({ Fr: 1000, Fa: 400, X: 0.56, Y: 1.5 }), 1160, 1e-9));

// ---- bolt ----
test('torqueFromPreload 20 kN M8 K=0.2 → 32 N·m', () => near(bolt.torqueFromPreload(20000, 8), 32, 1e-9));
test('preloadFromTorque inverse', () => near(bolt.preloadFromTorque(32, 8, 0.2), 20000, 1e-6));
test('stressArea M8x1.25 = 36.6 mm²', () => near(bolt.stressArea(8, 1.25), 36.6, 0.05));
test('proofLoad ISO 898-1: 10.9 M8 = 36.6*830; 8.8 uses 580 MPa ≤M16, 600 above', () => {
  near(bolt.proofLoad(8, 1.25, '10.9'), 36.6 * 830, 60);
  near(bolt.proofLoad(8, 1.25, '8.8'), 36.6 * 580, 60);
  near(bolt.proofLoad(20, 2.5, '8.8'), 245 * 600, 300);
  assert.throws(() => bolt.proofLoad(8, 1.25, '4.6'), RangeError);
});
test('jointLoadShare kb=1 kc=4 → 0.2', () => near(bolt.jointLoadShare(1, 4), 0.2, 1e-12));

// ---- steer ----
test('rackTravel m=2 z=15 per 360° = 94.25 mm', () => near(steer.rackTravel(2, 15, 360), 94.25, 0.01));
test('ackermannInner outer 20° L=1530 t=1200 → 26.99°', () => near(steer.ackermannInner(20, 1530, 1200), 26.99, 0.01));
test('freePlayDeg 0.1 mm backlash on Ø30 pinion → 0.382°', () => near(steer.freePlayDeg(0.1, 30), 0.382, 1e-3));

// ---- 第 4 章例題與追加函式 ----
test('spanMeasurement m=2 z=20 α=20 x=0 → k=3, W≈15.321 mm', () => {
  const r = gear.spanMeasurement({ m: 2, z: 20, alphaDeg: 20, x: 0 });
  assert.strictEqual(r.k, 3); near(r.W, 15.321, 0.002);
});
test('agmaAllowable through-hardened grade 1: HB250 → St 221.55, Sc 755 MPa', () => {
  const a = gear.agmaAllowable(250); near(a.St, 221.55, 0.01); near(a.Sc, 755, 0.01);
});
test('chapter 4 worked example: T=65 N·m, m=2.5, z=14, b=20 → Ft 3714 N, σ 268 MPa', () => {
  const Ft = 2 * 65 * 1000 / (2.5 * 14);
  near(Ft, 3714.3, 0.1);
  near(gear.lewisStress({ Ft, b: 20, m: 2.5, Y: gear.lewisY(14) }), 268.2, 0.1);
});

// ---- thread / joint / bushing (ch09–10) ----
test('threadDims M8x1.25 matches ISO 724 d2=7.188 d3=6.466', () => {
  const t = bolt.threadDims(8, 1.25);
  near(t.d2, 7.188, 1e-3, 'd2'); near(t.d3, 6.466, 1e-3, 'd3'); near(t.H, 1.0825, 1e-3, 'H');
});
test('jointLoads: bolt takes C·P, members lose (1−C)·P, separation at Fi/(1−C)', () => {
  const j = bolt.jointLoads(10000, 4000, 0.25);
  near(j.Fb, 11000, 1e-9); near(j.Fm, 7000, 1e-9); near(j.Psep, 13333.33, 0.01); assert.strictEqual(j.separated, false);
  const s = bolt.jointLoads(10000, 20000, 0.25);
  assert.strictEqual(s.separated, true); near(s.Fm, 0, 1e-9); near(s.Fb, 20000, 1e-9);
});
test('pressFit same steel a=10 b=12 c=20 δ=0.02 → p≈21.73 MPa, ID closes ≈0.0142 mm (Shigley 3-57)', () => {
  const r = bushing.pressFit({ a: 10, b: 12, c: 20, delta: 0.02, Ei: 200000, nui: 0.3, Eo: 200000, nuo: 0.3 });
  near(r.p, 21.728, 1e-3, 'p'); near(r.idClose, 0.014222, 1e-5, 'idClose');
});

// ---- materials (ch13) ----
test('materials.index: 7075-T6 tension σy/ρ ≈ 179 kN·m/kg; beam bending σ^(2/3)/ρ; stiffness E/ρ', () => {
  const m = materials.get('al7075');
  near(materials.index(m, 'tension'), 503 / 2.81, 1e-9);
  near(materials.index(m, 'beamStrength'), Math.pow(503, 2 / 3) / 2.81, 1e-9);
  near(materials.index(m, 'stiffness'), 71.7 / 2.81, 1e-9);
  assert.throws(() => materials.index(m, 'nope'), RangeError);
});
test('materials.massForTension: same load, mass ratio steel 4130 vs 7075 = (ρ/σ) ratio', () => {
  const a = materials.get('al7075'), s = materials.get('4130');
  near(materials.relativeMass(s, a, 'tension'), (7.85 / 460) / (2.81 / 503), 1e-9);
});

// ---- final review fixes ----
test('steer.turnRadius: rear-axle centre radius = L/tan δo − t/2 (δo=20°, L=1530, t=1200 → 3.604 m)', () => {
  near(steer.turnRadius(20, 1530, 1200), 1530 / Math.tan(20 * Math.PI / 180) - 600, 1e-9);
  near(steer.turnRadius(20, 1530, 1200), 3603.6, 0.1);
});
test('bearing.l10Revs rejects non-positive C or P instead of returning NaN/Infinity', () => {
  assert.throws(() => bearing.l10Revs(-5, 1, 10 / 3), RangeError);
  assert.throws(() => bearing.l10Revs(10, 0), RangeError);
  assert.throws(() => bearing.l10Revs(0, 1), RangeError);
});

// ---- extra widgets ----
test('bolt.bearingPressure: M8 SHCS dw=12.3, hole 9, 16 kN → ≈290 MPa; washer Ø16 → ≈117 MPa', () => {
  near(bolt.bearingPressure(16000, 12.3, 9), 16000 / (Math.PI / 4 * (12.3 ** 2 - 81)), 1e-9);
  near(bolt.bearingPressure(16000, 16, 9), 116.4, 0.2);
});
test('fits.thermalFitChange: Ø35 Al housing vs steel ring, ΔT=60 K → bore grows 35·(23−12)e-6·60 = 0.0231 mm more', () => {
  near(fits.thermalFitChange(35, 23e-6, 12e-6, 60), 0.0231, 1e-4);
});
test('fits.capability: μ centred, σ=T/12 → Cp=Cpk=2; shifted by σ → Cpk=5/3', () => {
  const c = fits.capability({ mu: 0, sigma: 1, lsl: -6, usl: 6 });
  near(c.cp, 2, 1e-12); near(c.cpk, 2, 1e-12);
  near(fits.capability({ mu: 1, sigma: 1, lsl: -6, usl: 6 }).cpk, 5 / 3, 1e-12);
});
test('steer.seriesStiffness: 1/k = Σ1/ki; two 100 N·m/° springs → 50', () => {
  near(steer.seriesStiffness([100, 100]), 50, 1e-12);
  near(steer.seriesStiffness([200, 100, 50]), 1 / (1 / 200 + 1 / 100 + 1 / 50), 1e-12);
});
test('fits.mmcBonus: hole Ø8.0–8.2 at Ø8.15, position Ø0.1 Ⓜ → Ø0.25 allowed', () => {
  near(fits.mmcBonus({ tol: 0.1, mmcSize: 8.0, actual: 8.15, isHole: true }), 0.25, 1e-12);
  near(fits.mmcBonus({ tol: 0.1, mmcSize: 8.0, actual: 7.95, isHole: true }), 0.1, 1e-12);
});
