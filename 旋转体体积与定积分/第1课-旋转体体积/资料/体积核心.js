/* 旋转体体积的全部计算。区域由上曲线 f、下曲线 g、区间 [a,b] 给出。
   绕水平轴 y=k：垂直切片，得到圆片或垫圈；绕竖直轴 x=h：竖条转一圈，得到圆筒。单位任意。 */
const Vol = (() => {
  const PI = Math.PI, simp = (F, a, b, n = 2000) => { const h = (b - a) / n; let s = F(a) + F(b); for (let i = 1; i < n; i++) s += F(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  /* 端点处根号导数无穷大，用 x=a+(b-a)(1-cosθ)/2 换元后再积分，精度到 1e-9 以上 */
  const quad = (F, a, b) => simp(t => F(a + (b - a) * (1 - Math.cos(t)) / 2) * (b - a) / 2 * Math.sin(t), 0, PI);
  const SH = {
    sqrt: { name: 'y = √x', a: 0, b: 4, f: x => Math.sqrt(Math.max(0, x)), g: () => 0, ftxt: '√x', gtxt: '0' },
    sin: { name: 'y = sin x', a: 0, b: PI, f: x => Math.max(0, Math.sin(x)), g: () => 0, ftxt: 'sin x', gtxt: '0' },
    leaf: { name: '√x 与 x/2 之间', a: 0, b: 4, f: x => Math.sqrt(Math.max(0, x)), g: x => x / 2, ftxt: '√x', gtxt: 'x/2' },
    ring: { name: '圆 (x−3)²+y²=1', a: 2, b: 4, f: x => Math.sqrt(Math.max(0, 1 - (x - 3) ** 2)), g: x => -Math.sqrt(Math.max(0, 1 - (x - 3) ** 2)), ftxt: '√(1−(x−3)²)', gtxt: '−√(1−(x−3)²)' }
  };
  /* 到水平轴 y=k 的内外半径（轴不穿过区域内部时成立） */
  const radii = (s, x, k = 0) => { const p = Math.abs(s.f(x) - k), q = Math.abs(s.g(x) - k); return [Math.min(p, q), Math.max(p, q)]; };
  const washer = (s, k = 0) => PI * quad(x => { const [r, R] = radii(s, x, k); return R * R - r * r; }, s.a, s.b);
  const wrong = (s, k = 0) => PI * quad(x => { const [r, R] = radii(s, x, k); return (R - r) ** 2; }, s.a, s.b);          // 常见错误：π(R−r)²
  const shell = (s, h = 0) => 2 * PI * quad(x => Math.abs(x - h) * (s.f(x) - s.g(x)), s.a, s.b);
  /* n 份近似：mode 'l' 左端点 | 'm' 中点 | 'r' 右端点 */
  const cut = (s, n, i, mode = 'm') => { const d = (s.b - s.a) / n, x0 = s.a + i * d; return { d, x0, x1: x0 + d, x: x0 + d * { l: 0, m: .5, r: 1 }[mode] }; };
  const sumWasher = (s, n, k = 0, mode = 'm') => { let v = 0; for (let i = 0; i < n; i++) { const c = cut(s, n, i, mode), [r, R] = radii(s, c.x, k); v += PI * (R * R - r * r) * c.d; } return v; };
  /* 圆筒的精确体积 π(x1²−x0²)·高；展开后约等于 2πx·高·Δx 的薄板，取中点时两者恰好相等 */
  const sumShell = (s, n, h = 0, mode = 'm') => { let v = 0; for (let i = 0; i < n; i++) { const c = cut(s, n, i, mode); v += 2 * PI * Math.abs(c.x - h) * (s.f(c.x) - s.g(c.x)) * c.d; } return v; };
  /* 区域边界多边形（逆时针），给三维和二维画图用 */
  const poly = (s, m = 96) => { const lo = [], hi = []; for (let i = 0; i <= m; i++) { const x = s.a + (s.b - s.a) * (1 - Math.cos(PI * i / m)) / 2; lo.push([x, s.g(x)]); hi.push([x, s.f(x)]); } const P = [...lo, ...hi.reverse()], o = []; P.forEach(p => { const q = o[o.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) o.push(p); }); const e = o[0], z = o[o.length - 1]; if (Math.hypot(e[0] - z[0], e[1] - z[1]) < 1e-6) o.pop(); return o; };
  /* ---- 拉坯：杯子内壁半径 r(h)，h 从 0 到 H（厘米），由等距控制点的单调三次插值给出，不会过冲 ---- */
  function profile(r, H) { const n = r.length - 1, d = H / n, m = r.map((_, i) => { const s0 = i ? (r[i] - r[i - 1]) / d : (r[1] - r[0]) / d, s1 = i < n ? (r[i + 1] - r[i]) / d : s0; if (!i || i === n) return i ? s0 : s1; return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); }); return h => { h = Math.max(0, Math.min(H, h)); const i = Math.min(n - 1, Math.floor(h / d)), t = h / d - i, t2 = t * t, t3 = t2 * t; return r[i] * (2 * t3 - 3 * t2 + 1) + m[i] * d * (t3 - 2 * t2 + t) + r[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * d * (t3 - t2); }; }
  const capacity = (rf, h) => PI * simp(y => rf(y) ** 2, 0, h, 600);                                                   // 立方厘米 = 毫升
  const levelFor = (rf, H, v) => { let a = 0, b = H; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; capacity(rf, m) < v ? a = m : b = m; } return (a + b) / 2; };
  return { SH, radii, washer, wrong, shell, cut, sumWasher, sumShell, poly, profile, capacity, levelFor, quad, simp };
})(); if (typeof module !== 'undefined') module.exports = Vol;
