/* 二维联合分布课计算核心。所有密度、概率、抽样都从这里取，不要另写公式。 */
const Pr = (() => {
  const SQ = Math.sqrt(2 * Math.PI), phi = x => Math.exp(-x * x / 2) / SQ;
  /* 标准正态分布函数，误差小于 1e-13 量级（级数 + 连分式） */
  function Phi(x) { if (x < -38) return 0; if (x > 38) return 1; if (Math.abs(x) < 3) { let s = x, t = x; for (let k = 1; k < 120; k++) { t *= x * x / (2 * k + 1); s += t; if (Math.abs(t) < 1e-17) break; } return .5 + s * phi(x); } const z = Math.abs(x); let f = 0; for (let k = 80; k > 0; k--) f = k / (z + f); const q = phi(z) / (z + f); return x > 0 ? 1 - q : q; }
  const GX = [.1488743389816312, .4333953941292472, .6794095682990244, .8650633666889845, .9739065285171717], GW = [.2955242247147529, .2692667193099963, .219086362515982, .1494513491505806, .0666713443086881], gauss = (f, a, b, n = 24) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) { const m = a + (i + .5) * h; for (let j = 0; j < 5; j++) s += GW[j] * (f(m + GX[j] * h / 2) + f(m - GX[j] * h / 2)); } return s * h / 2; };
  /* 二维正态：mx,my 均值，sx,sy 标准差，r 相关系数 */
  const N2 = ({ mx = 0, my = 0, sx = 1, sy = 1, r = 0 } = {}) => { const q = Math.sqrt(1 - r * r), pdf = (x, y) => { const u = (x - mx) / sx, v = (y - my) / sy; return Math.exp(-(u * u - 2 * r * u * v + v * v) / (2 * q * q)) / (2 * Math.PI * sx * sy * q); }; return { type: 'n', mx, my, sx, sy, r, pdf, fx: x => phi((x - mx) / sx) / sx, fy: y => phi((y - my) / sy) / sy, cmean: x => my + r * sy / sx * (x - mx), csd: sy * q, cond: (y, x) => { const m = my + r * sy / sx * (x - mx), s = sy * q; return phi((y - m) / s) / s; }, prob: (a, b, c, d) => gauss(x => { const m = my + r * sy / sx * (x - mx), s = sy * q; return phi((x - mx) / sx) / sx * (Phi((d - m) / s) - Phi((c - m) / s)); }, Math.max(a, mx - 9 * sx), Math.min(b, mx + 9 * sx), 60), sample: R => { const [u, v] = gs(R); return [mx + sx * u, my + sy * (r * u + q * v)]; } }; };
  const gs = R => { const a = Math.sqrt(-2 * Math.log(1 - R())), b = 2 * Math.PI * R(); return [a * Math.cos(b), a * Math.sin(b)]; };
  /* 圆盘上的均匀分布：不相关，但不独立 */
  const DISK = (a = 2) => ({ type: 'disk', a, r: 0, pdf: (x, y) => x * x + y * y <= a * a ? 1 / (Math.PI * a * a) : 0, fx: x => Math.abs(x) < a ? 2 * Math.sqrt(a * a - x * x) / (Math.PI * a * a) : 0, fy: y => Math.abs(y) < a ? 2 * Math.sqrt(a * a - y * y) / (Math.PI * a * a) : 0, half: x => Math.abs(x) < a ? Math.sqrt(a * a - x * x) : 0, cond: (y, x) => { const h = Math.sqrt(Math.max(0, a * a - x * x)); return h && Math.abs(y) <= h ? 1 / (2 * h) : 0; }, sample: R => { const q = a * Math.sqrt(R()), t = 2 * Math.PI * R(); return [q * Math.cos(t), q * Math.sin(t)]; } });
  /* 三角形 0<y<x<1 上的均匀分布，密度 2：考试最常见的一类 */
  const TRI = { type: 'tri', r: .5, pdf: (x, y) => y > 0 && y < x && x < 1 ? 2 : 0, fx: x => x > 0 && x < 1 ? 2 * x : 0, fy: y => y > 0 && y < 1 ? 2 * (1 - y) : 0, cond: (y, x) => x > 0 && x < 1 && y > 0 && y < x ? 1 / x : 0, sample: R => { const a = R(), b = R(); return [Math.max(a, b), Math.min(a, b)]; } };
  const rng = (s = 12345) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const corr = P => { let n = P.length, a = 0, b = 0, c = 0, d = 0, e = 0; for (const [x, y] of P) { a += x; b += y; } a /= n; b /= n; for (const [x, y] of P) { c += (x - a) ** 2; d += (y - b) ** 2; e += (x - a) * (y - b); } return e / Math.sqrt(c * d); };
  /* 第 6 页第 1 关：看云猜相关系数，误差不超过 0.1 算对 */
  const GUESS = [.8, -.5, .3];
  return { phi, Phi, gauss, N2, DISK, TRI, rng, corr, GUESS };
})();
if (typeof module !== 'undefined') module.exports = Pr;
