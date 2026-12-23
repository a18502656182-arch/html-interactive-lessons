/* 电磁感应课计算核心。单位全部用国际单位制（米、特斯拉、韦伯、伏特、安培、牛顿）。所有数字和场线都从这里取。 */
const Em = (() => {
  const MU = 4e-7 * Math.PI, PI = Math.PI;
  /* 完全椭圆积分 K(m)、E(m)，m=k²，算术几何平均法 */
  function KE(m) { let a = 1, b = Math.sqrt(1 - m), c = Math.sqrt(m), s = c * c / 2, p = .5; for (let i = 0; i < 30 && Math.abs(c) > 1e-15; i++) { const t = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = t; p *= 2; s += p * c * c; } const K = PI / (2 * a); return [K, K * (1 - s)]; }
  /* 单匝电流环（半径 a，中心在 z=0，电流 1 A）在 (r,z) 处的场：[Br, Bz] */
  function loopB(a, r, z) { r = Math.abs(r); if (r < 1e-9) return [0, MU * a * a / 2 / Math.pow(a * a + z * z, 1.5)]; const q = (a + r) ** 2 + z * z, d = (a - r) ** 2 + z * z, m = 4 * a * r / q, [K, E] = KE(Math.min(m, 1 - 1e-12)), c = MU / (2 * PI * Math.sqrt(q)); return [c * z / r * (-K + (a * a + r * r + z * z) / d * E), c * (K + (a * a - r * r - z * z) / d * E)]; }
  /* 两个同轴圆环的互感，半径 a、b，相距 z */
  function mutual(a, b, z) { const m = 4 * a * b / ((a + b) ** 2 + z * z), k = Math.sqrt(m); if (k < 1e-9) return 0; const [K, E] = KE(m); return MU * Math.sqrt(a * b) * ((2 / k - k) * K - 2 / k * E); }
  /* 柱形磁铁：半径 R、长 L、剩磁 Br，等效成侧面一圈圈电流。N 极朝 +z */
  const MAG = { R: .010, L: .050, Br: 1.2, n: 24 }, dI = MAG.Br / MU * MAG.L / MAG.n, zs = Array.from({ length: MAG.n }, (_, i) => ((i + .5) / MAG.n - .5) * MAG.L);
  const magB = (r, z) => { let a = 0, b = 0; for (const s of zs) { const [x, y] = loopB(MAG.R, r, z - s); a += x * dI; b += y * dI; } return [a, b]; };
  /* 三维场：磁铁轴沿 +X（N 极朝 +X），中心在 (x0,0,0)，p=[x,y,z]，返回 [Bx,By,Bz] */
  const magB3 = (p, x0 = 0, pole = 1) => { const x = p[0] - x0, r = Math.hypot(p[1], p[2]), [br, bz] = magB(r, x); return [bz * pole, r < 1e-9 ? 0 : br * p[1] / r * pole, r < 1e-9 ? 0 : br * p[2] / r * pole]; };
  /* 第 1、3 页线圈：半径 rc、匝数 N、回路总电阻 Rk。磁铁中心相对线圈中心的位移 x */
  const COIL = { rc: .020, N: 300, Rk: 60 }, flux1 = x => { let s = 0; for (const q of zs) s += mutual(MAG.R, COIL.rc, x + q) * dI; return s; };
  const flux = (x, pole = 1) => pole * flux1(x), dflux = (x, pole = 1) => (flux(x + 1e-5, pole) - flux(x - 1e-5, pole)) / 2e-5, emf = (x, v, pole = 1) => -COIL.N * dflux(x, pole) * v;
  /* 第 2 页：匀强场里的线圈 */
  const PHI = { B: .5, S: .02, phi: (B, S, th) => B * S * Math.cos(th * PI / 180) };
  /* 第 4 页：导轨。B 垂直导轨平面，L 导轨间距，R 总电阻 */
  const RAIL = { B: .8, L: .25, R: .5, run: (B, L, R, v) => { const e = B * L * v, i = e / R; return { e, i, F: B * i * L, P: i * i * R, Pin: B * i * L * v }; } };
  /* 第 5 页：发电机。N 匝、面积 S、场 B、转速 n（转/秒）。t=0 时线圈平面与磁感线垂直（磁通最大） */
  const GEN = { N: 100, B: .3, S: .015, at: (n, t) => { const w = 2 * PI * n, p = GEN.B * GEN.S * Math.cos(w * t); return { w, phi: p, e: GEN.N * GEN.B * GEN.S * w * Math.sin(w * t), em: GEN.N * GEN.B * GEN.S * w, erms: GEN.N * GEN.B * GEN.S * w / Math.SQRT2, f: n }; } };
  /* 第 6 页：磁铁在长铜管里下落。偶极近似 + 薄壁长管：阻力 F = 45 μ0² m² σ w v / (1024 a⁴) */
  const TUBE = { a: .009, w: .002, len: 1, g: 9.8, R: .006, L: .012, Br: 1.2, rho: 7500, mats: { 塑料管: 0, 铝管: 3.5e7, 铜管: 5.8e7 } };
  const V = PI * TUBE.R ** 2 * TUBE.L; TUBE.M = TUBE.rho * V; TUBE.m = TUBE.Br * V / MU; TUBE.k = s => 45 * MU * MU * TUBE.m ** 2 * s * TUBE.w / (1024 * TUBE.a ** 4);
  TUBE.fall = (s, t) => { const k = TUBE.k(s), g = TUBE.g; if (!k) return { x: g * t * t / 2, v: g * t }; const q = TUBE.M / k, vt = q * g; return { x: vt * (t - q * (1 - Math.exp(-t / q))), v: vt * (1 - Math.exp(-t / q)), vt, tau: q }; };
  TUBE.time = s => { let a = 0, b = 200; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; TUBE.fall(s, m).x < TUBE.len ? a = m : b = m; } return b; };
  /* 第 3 页的四种情况。pole=1 表示 N 极朝向线圈（磁铁从左边 −x 来，N 极朝 +x）；mv=1 靠近，−1 离开。
     want：线圈靠磁铁那一面感应出的磁极；cur：从磁铁那一侧看线圈，电流方向 */
  const LENZ = [{ pole: 1, mv: 1, want: 'N', cur: '逆时针' }, { pole: 1, mv: -1, want: 'S', cur: '顺时针' }, { pole: -1, mv: 1, want: 'S', cur: '顺时针' }, { pole: -1, mv: -1, want: 'N', cur: '逆时针' }];
  return { MU, KE, loopB, mutual, MAG, magB, magB3, COIL, flux, dflux, emf, PHI, RAIL, GEN, TUBE, LENZ };
})();
if (typeof module !== 'undefined') module.exports = Em;
