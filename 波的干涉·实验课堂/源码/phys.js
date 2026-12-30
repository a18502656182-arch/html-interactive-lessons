/* 物理核心：不碰 DOM / WebGL，node 可直接 require 做数值验证。全课的画面、读数、曲线、板书、声音都只从这里取值。 */
const PH = (() => {
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mod = (a, n) => ((a % n) + n) % n;
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const EPS2 = 0.01;                                   // 波源处柔化半径² (0.1 单位)，2 单位外路程误差 < 0.003

  /* 相位无规跳变：32 段随机相位，每段持续 JT 个周期，段间平滑过渡 */
  const JN = 32, JT = 2.5, JIT = (() => { let s = 7, a = []; for (let i = 0; i < JN; i++) { s = (s * 16807) % 2147483647; a.push(s / 2147483647 * TAU) } a[0] = 0; return a })();
  const jitter = c => { if (c < 0) return 0; const u = c / JT, i = Math.floor(u), q = smooth(.82, 1, u - i); return JIT[i % JN] * (1 - q) + JIT[(i + 1) % JN] * q };

  /* 通用点波源: {x,z,A,k,w,ph,jit,dec}  长度单位任意但须一致，返回某点单列波的 {y, 相位, 实际振幅} */
  const dist = (s, x, z) => Math.sqrt((x - s.x) ** 2 + (z - s.z) ** 2 + EPS2);
  const wave = (s, x, z, t) => {
    const r = dist(s, x, z), tau = t - r * s.k / s.w, T = TAU / s.w;
    if (tau <= 0 || !s.A) return { y: 0, th: 0, a: 0, r };
    const a = s.A * smooth(0, .5 * T, tau) * (s.dec ? Math.sqrt(4 / (r + 4)) : 1), th = s.w * tau + s.ph + (s.jit ? jitter(tau / T) : 0);
    return { y: a * Math.sin(th), th, a, r };
  };
  const field = (S, x, z, t) => { const p = S.map(s => wave(s, x, z, t)); return { y: p.reduce((q, e) => q + e.y, 0), p } };
  /* 瞬时合振幅：把已到达的各列波当相量相加 */
  const amp = (S, x, z, t) => { let c = 0, s = 0; for (const e of S) { const q = wave(e, x, z, t); c += q.a * Math.cos(q.th); s += q.a * Math.sin(q.th) } return Math.hypot(c, s) };
  const coherent = S => S.length > 1 && S.every(s => Math.abs(s.w - S[0].w) < 1e-6 * S[0].w && !s.jit);
  /* 路程差折合成波长数，并计入初相差：整数 → 加强，半整数 → 减弱 */
  const order = (S, x, z) => (dist(S[0], x, z) - dist(S[1], x, z)) * S[0].k / TAU + (S[1].ph - S[0].ph) / TAU;
  const verdict = q => { const f = Math.abs(q - Math.round(q)); return f < .04 ? '加强' : f > .46 ? '减弱' : '介于两者之间' };

  /* 绳：mode 'pulse' 两个脉冲相向；'cont' 两端连续振动 */
  const shapes = { sine: u => Math.sin(Math.PI * u), tri: u => 1 - Math.abs(2 * u - 1), bump: u => Math.sin(Math.PI * u) ** 2 };
  const ropeC = (R, t) => [R.w1 / 2 + .25 + R.v * t, R.L - R.w2 / 2 - .25 - R.v * t];
  const rope = (R, x, t) => {
    if (R.mode === 'pulse') {
      const [c1, c2] = ropeC(R, t), f = shapes[R.shape] || shapes.sine, u1 = (x - c1) / R.w1 + .5, u2 = (x - c2) / R.w2 + .5;
      const y1 = u1 > 0 && u1 < 1 ? R.A1 * f(u1) : 0, y2 = u2 > 0 && u2 < 1 ? R.A2 * f(u2) : 0;
      return { y1, y2, y: y1 + y2, z: 0 };
    }
    const w = TAU * R.f, T = 1 / R.f, g = (d, A, ph) => { const tau = t - d / R.v; return tau <= 0 ? 0 : A * smooth(0, .5 * T, tau) * Math.sin(w * tau + ph) };
    const y1 = g(x, R.A1, 0), q = g(R.L - x, R.A2, R.phi * Math.PI / 180), th = (R.th || 0) * Math.PI / 180;
    return { y1, y2: q * Math.cos(th), y: y1 + q * Math.cos(th), z: q * Math.sin(th) };
  };
  const ropeMeet = R => { const [a, b] = ropeC(R, 0); return (b - a) / 2 / R.v };
  const ropeV = (R, x, t) => { const h = 1e-4; const a = rope(R, x, t - h), b = rope(R, x, t + h); return { v1: (b.y1 - a.y1) / 2 / h, v2: (b.y2 - a.y2) / 2 / h, v: (b.y - a.y) / 2 / h } };
  /* 稳态下一周期内离开平衡位置的最大、最小距离 */
  const ropeAmp = (R, x) => { const T = 1 / R.f, t0 = R.L / R.v + 2 * T; let m = 0, n = 1e9; for (let i = 0; i < 96; i++) { const q = rope(R, x, t0 + T * i / 96), e = Math.hypot(q.y, q.z); m = Math.max(m, e); n = Math.min(n, e) } return { max: m, min: n } };
  /* AB 间合振幅极小点：|x-(L-x)| 折合波长数 + 初相差 = 半整数 */
  const ropeNodes = R => { const lam = R.v / R.f, out = []; for (let n = -60; n <= 60; n++) { const x = (R.L + (n + .5 - R.phi / 360) * lam) / 2; if (x > 1e-6 && x < R.L - 1e-6) out.push(x) } return out };

  /* 消声管：下行支路为基准，上行支路多走 2s；降噪管：扬声器注入反相波 */
  const NOISE = { single: [[425, 1, 0]], mix: [[425, .5, 0], [255, .3, 1.1], [680, .2, 2.3]] };
  const pipe = (P, t) => {
    let y1 = 0, y2 = 0; const V = 340;
    for (const [f0, a, ph] of NOISE[P.noise]) {
      const f = P.noise === 'single' ? P.f : f0, w = TAU * f;
      if (P.mode === 'silencer') { y1 += .5 * a * Math.sin(w * (t - P.s * 2 / V) + ph); y2 += .5 * a * Math.sin(w * t + ph) }
      else { y1 += a * Math.sin(w * t + ph); y2 += P.on ? P.g * a * Math.sin(w * t + ph + Math.PI + P.err * Math.PI / 180) : 0 }
    }
    return { y1, y2, y: y1 + y2 };
  };
  const pipeTrans = (P, f) => P.mode === 'silencer' ? Math.abs(Math.cos(Math.PI * 2 * P.s * f / 340)) : P.on ? Math.hypot(1 - P.g * Math.cos(P.err * Math.PI / 180), P.g * Math.sin(P.err * Math.PI / 180)) : 1;
  /* 透过声强比（各频率能量相加）与分贝 */
  const pipeOut = P => { let e = 0, e0 = 0; for (const [f0, a] of NOISE[P.noise]) { const f = P.noise === 'single' ? P.f : f0; e += (a * pipeTrans(P, f)) ** 2; e0 += a * a } const r = Math.sqrt(e / e0); return { r, dB: r < 1e-3 ? -60 : Math.max(-60, 20 * Math.log10(r)) } };

  /* 自由水槽：二维波动方程差分求解（各向同性 9 点拉普拉斯 + 海绵边界），任意波源、挡板由它真实算出 */
  class Tank2D {
    constructor(W = 48, H = 30, n = 240) { this.W = W; this.H = H; this.nx = n; this.dx = W / n; this.ny = Math.round(H / this.dx); const N = this.nx * this.ny; this.u = new Float32Array(N); this.p = new Float32Array(N); this.q = new Float32Array(N); this.damp = new Float32Array(N); this.wall = new Uint8Array(N); this.e = new Float32Array(N); this.lap = new Float32Array(N); this.v = 20; this.t = 0; this.reflect = false; this.setEdge(false) }
    setEdge(r) { this.reflect = r; const { nx, ny } = this, B = 26; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = Math.min(i, j, nx - 1 - i, ny - 1 - j); this.damp[j * nx + i] = r || d >= B ? 0 : .16 * ((B - d) / B) ** 2 } }
    reset() { this.u.fill(0); this.p.fill(0); this.e.fill(0); this.lap.fill(0); this.t = 0 }
    ij(x, z) { return [clamp(Math.round((x + this.W / 2) / this.dx - .5), 0, this.nx - 1), clamp(Math.round((z + this.H / 2) / this.dx - .5), 0, this.ny - 1)] }
    setWalls(ws) { this.wall.fill(0); const { nx, ny, dx } = this; for (const w of ws) { const c = Math.cos(w.rot), s = Math.sin(w.rot); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = (i + .5) * dx - this.W / 2 - w.x, Z = (j + .5) * dx - this.H / 2 - w.z, a = X * c + Z * s, b = -X * s + Z * c; if (Math.abs(a) <= w.len / 2 && Math.abs(b) <= .3) { const k = j * nx + i; this.wall[k] = 1; this.u[k] = this.p[k] = 0 } } } }
    get dt() { return .62 * this.dx / this.v }
    step(src) {
      const { nx, ny, u, p, q, damp, wall, lap } = this, dt = this.dt, c2 = (this.v * dt / this.dx) ** 2;
      for (let j = 1; j < ny - 1; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) {
        if (wall[k]) { q[k] = 0; continue }
        const c = u[k], g = m => wall[m] ? c : u[m];      // 挡板按刚性边界处理（法向导数为零）
        const L = (4 * (g(k - 1) + g(k + 1) + g(k - nx) + g(k + nx)) + g(k - nx - 1) + g(k - nx + 1) + g(k + nx - 1) + g(k + nx + 1) - 20 * c) / 6;
        lap[k] = L; const d = damp[k]; q[k] = (2 * c - p[k] * (1 - d) + c2 * L) / (1 + d);
      }
      for (let i = 0; i < nx; i++) { q[i] = q[i + nx]; q[(ny - 1) * nx + i] = q[(ny - 2) * nx + i] } for (let j = 0; j < ny; j++) { q[j * nx] = q[j * nx + 1]; q[j * nx + nx - 1] = q[j * nx + nx - 2] }
      this.t += dt;
      for (const s of src) { const [i, j] = this.ij(s.x, s.z), w = TAU * s.f, T = 1 / s.f, a = s.A * smooth(0, T, this.t) * Math.sin(w * this.t + s.ph * Math.PI / 180) * w * w * 18.6 * Math.pow(5 / s.f, 1.5) * dt * dt; for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const I = i + b, J = j + c; if (I > 0 && J > 0 && I < nx - 1 && J < ny - 1 && !wall[J * nx + I]) q[J * nx + I] += a * Math.exp(-(b * b + c * c) / 2.2) * .9 } }
      this.p = u; this.u = q; this.q = p;
      const g = 1 - Math.exp(-dt * 2.2), e = this.e, U = this.u; for (let k = 0; k < U.length; k++) e[k] += (U[k] * U[k] * 2 - e[k]) * g;     // e → 振幅²的滑动平均
    }
    drop(x, z, a = .5) { const [i, j] = this.ij(x, z); for (let b = -13; b <= 13; b++) for (let c = -13; c <= 13; c++) { const I = i + b, J = j + c; if (I < 1 || J < 1 || I > this.nx - 2 || J > this.ny - 2) continue; const k = J * this.nx + I, r = (b * b + c * c) / 20, y = -a * (1 - r) * Math.exp(-r); this.u[k] += y; this.p[k] += y } }
    at(x, z) { const [i, j] = this.ij(x, z), k = j * this.nx + i; return { y: this.u[k], a: Math.sqrt(Math.max(0, this.e[k])) } }
    snap() { return { t: this.t, u: this.u.slice(), p: this.p.slice(), e: this.e.slice() } }
    load(s) { this.t = s.t; this.u.set(s.u); this.p.set(s.p); this.e.set(s.e) }
  }
  return { TAU, clamp, mod, smooth, JIT, JN, JT, EPS2, jitter, dist, wave, field, amp, coherent, order, verdict, rope, ropeC, ropeMeet, ropeV, ropeAmp, ropeNodes, pipe, pipeTrans, pipeOut, NOISE, Tank2D };
})();
if (typeof module !== 'undefined') module.exports = PH;
