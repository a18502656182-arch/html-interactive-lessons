/* 心脏循环模型：四腔时变弹性 + 体/肺循环弹性腔 + 压差驱动的瓣膜（伯努利 + 惯性）。
   单位：mmHg、mL、s。每次改参数都从头算到稳态，再把最后一个心动周期存成表，界面按时间查表。 */
const Heart = (() => {
  const BASE = { hr: 75, pre: 1, svr: 1, con: 1, asA: 1, mrA: 0, arA: 0, msA: 1, lus: 1 };
  const PRESET = {
    normal: { name: '正常（安静）', p: {} },
    sport: { name: '运动', p: { hr: 130, pre: 1.55, svr: .5, con: 1.6, lus: 1.8 } },
    hyper: { name: '高血压', p: { svr: 1.55, con: 1.18, pre: 1.05 } },
    failure: { name: '收缩性心衰', p: { con: .42, pre: 1.5, hr: 90, svr: 1.18 } },
    as: { name: '主动脉瓣狭窄', p: { asA: .155, con: 1.35, pre: 1.06 } },
    mr: { name: '二尖瓣关闭不全', p: { mrA: .13, pre: 1.28, con: 1 } },
  };
  const KB = 1.06 / 2 / 1333.2;                       // 伯努利系数：ΔP = KB·(Q/A)²
  const hill = (t, T1, T2, n1, n2) => { const a = Math.pow(t / T1, n1), b = Math.pow(t / T2, n2); return a / (1 + a) / (1 + b); };
  function activation(T, lus) {                             // 归一化激活函数，收缩时程随心率缩短
    const s = Math.pow(T / .8, .42), r = s / Math.pow(lus, .3);
    const peak = (f, L) => { let m = 0; for (let i = 0; i <= 800; i++) m = Math.max(m, f(i / 800 * L)); return m; };
    const v = t => hill(t, K.T1 * s, K.T2 * r, K.n1, K.n2), a = t => hill(t, K.a1 * s, K.a2 * s, 2, 8), pv = peak(v, T), pa = peak(a, .4), ta = T - K.pr * s;
    return { v: t => v(t) / pv, a: t => a(((t - ta) % T + T) % T) / pa, ta };
  }
  const V = {                                          // 瓣口有效面积 cm²、惯性、开合速度
    mv: { A: 6.907, L: 4.5e-4, ko: 24, kc: 30 }, av: { A: 4.4, L: 1.2e-3, ko: 24, kc: 26 },
    tv: { A: 5.6, L: 4.5e-4, ko: 30, kc: 40 }, pv: { A: 4.2, L: 5.0e-4, ko: 40, kc: 40 } };
  const C = {
    lv: { E: 2.282, V0: 8, A: 1.186, B: 0.01913 }, rv: { E: 0.4125, V0: 8, A: .62, B: 0.01921 },
    la: { E: 0.36, V0: 3.579, A: 1.219, B: 0.04204 }, ra: { E: 0.255, V0: 6, A: .62, B: .040 } };
  const K = { Rc: 0.06459, Csa: 1.813, Rs: 0.935, Rv: .028, Cpa: 4.2, Rp: 0.08739, Cpv: 5.298, Rpv: 0.0203, vol: 299.7, T1: 0.3189, T2: 0.3217, n1: 1.19, n2: 22.43, a1: 0.07536, a2: 0.1111, pr: 0.1062 };
  function solve(opt, NT = 480) {
    const p = Object.assign({}, BASE, opt), T = 60 / p.hr, act = activation(T, p.lus), dt = Math.min(2.5e-4, T / 2400), N = Math.round(T / dt), h = T / N;
    const ch = (c, V, e, k) => { const x = V - c.V0; return k * c.E * e * x + (1 - e) * c.A * (Math.exp(c.B * x / (k > 1 ? 1 : 1)) - 1); };
    const Rc = K.Rc, Csa = K.Csa / Math.sqrt(Math.max(.6, p.svr)), Rs = K.Rs * p.svr, Csv = 62, Rv = K.Rv, Cpa = K.Cpa, Rcp = .012, Rp = K.Rp, Cpv = K.Cpv, Rpv = K.Rpv;
    let S = { lv: 120, rv: 125, la: 40, ra: 42, sa: 95 * Csa, sv: 0, pa: 15 * Cpa, pv: 9 * Cpv }; S.sv = K.vol * p.pre + (p.pre - 1) * 330;
    const q = { mv: 0, av: 0, tv: 0, pv: 0 }, z = { mv: 1, av: 0, tv: 1, pv: 0 }, lim = { mv: [p.mrA, p.msA], av: [p.arA, p.asA], tv: [0, 1], pv: [0, 1] };
    const step = (k, dP) => { const v = V[k]; const c = dP + (k === 'mv' || k === 'tv' ? .7 : 0);      // 房室瓣在压差接近零时半开漂浮；血流反向后才迅速关闭
      z[k] += h * (dP > 0 ? (1 - z[k]) * v.ko * dP : c < 0 ? z[k] * v.kc * c * (q[k] > 0 ? .3 : 1.6) : 0); z[k] = Math.min(1, Math.max(0, z[k]));
      const Amin = v.A * lim[k][0] * .55, Amax = v.A * lim[k][1], A = Amin + z[k] * (Amax - Amin); if (A < .02) { q[k] = 0; return; }
      const B = KB / (A * A), L = v.L * v.A / A; q[k] = (q[k] + h / L * dP) / (1 + h / L * B * Math.abs(q[k])); };
    const rec = [], keys = ['t', 'lvp', 'lap', 'aop', 'rvp', 'rap', 'pap', 'lvv', 'rvv', 'lav', 'rav', 'qmv', 'qav', 'qtv', 'qpv', 'qsv', 'qpv2', 'zmv', 'zav', 'ztv', 'zpv', 'ev', 'ea'];
    let prev = 0, beats = 0; const MAX = 45;
    for (let b = 0; b < MAX; b++) {
      const last = b === MAX - 1 || (b > 12 && Math.abs(S.lv - prev) < .02 && beats++ > 1); prev = S.lv; if (last) rec.length = 0;
      for (let i = 0; i < N; i++) {
        const t = i * h, ev = act.v(t), ea = act.a(t), P = { lv: ch(C.lv, S.lv, ev, p.con), rv: ch(C.rv, S.rv, ev, 1 + (p.con - 1) * .8), la: ch(C.la, S.la, ea, 1), ra: ch(C.ra, S.ra, ea, 1) };
        const psa = S.sa / Csa, ppa = S.pa / Cpa, psv = S.sv / Csv, ppv = S.pv / Cpv, pao = psa + Rc * q.av, ppt = ppa + Rcp * q.pv;
        step('mv', P.la - P.lv); step('tv', P.ra - P.rv); step('av', P.lv - pao); step('pv', P.rv - ppt);
        const qsv = (psv - P.ra) / Rv, qpv = (ppv - P.la) / Rpv, qs = (psa - psv) / Rs, qp = (ppa - ppv) / Rp;
        if (last) rec.push([t, P.lv, P.la, pao, P.rv, P.ra, ppt, S.lv, S.rv, S.la, S.ra, q.mv, q.av, q.tv, q.pv, qsv, qpv, z.mv, z.av, z.tv, z.pv, ev, ea]);
        S.lv += h * (q.mv - q.av); S.rv += h * (q.tv - q.pv); S.la += h * (qpv - q.mv); S.ra += h * (qsv - q.tv); S.sa += h * (q.av - qs); S.sv += h * (qs - qsv); S.pa += h * (q.pv - qp); S.pv += h * (qp - qpv);
      }
      if (last) break;
    }
    const D = {}; keys.forEach((k, j) => { const a = D[k] = new Float32Array(NT + 1); for (let i = 0; i <= NT; i++) { const x = i / NT * N, i0 = Math.floor(x) % N, i1 = (i0 + 1) % N, f = x - Math.floor(x); a[i] = rec[i0][j] * (1 - f) + rec[i1][j] * f; } }); D.t[NT] = T;
    return { p, T, N: NT, D, ta: act.ta, ...metrics(D, NT, T, act.ta, p) };
  }
  function metrics(D, N, T, ta, p) {
    const dt = T / N, mx = a => Math.max(...a), mn = a => Math.min(...a), at = f => { for (let i = 1; i < N; i++) if (f(i)) return i; return -1; };
    const ao = at(i => D.qav[i] > 8 && D.qav[i - 1] <= 8), ac = at(i => i > ao + 8 && D.qav[i] <= 0), mo = at(i => i > ac && D.qmv[i] > 8 && D.lap[i] > D.lvp[i] - 1);
    let mc = at(i => D.lvp[i] > D.lap[i]); let tq = 0, cq = 0, pk = ao; for (let i = ao; i < ac; i++) tq += Math.max(0, D.qav[i]); while (pk < ac && cq < tq * 2 / 3) cq += Math.max(0, D.qav[pk++]);   // 快速射血期：射出前三分之二
    let e = mo; for (let i = mo; i < N * ta / T; i++) if (D.qmv[i] > D.qmv[e]) e = i; const ia = Math.round(ta / dt); let rf = e; while (rf < ia - 1 && D.qmv[rf] > D.qmv[e] * .3) rf++;
    const EDV = mx(D.lvv), ESV = mn(D.lvv); let fwd = 0, reg = 0, tot = 0, atr = 0;
    for (let i = 0; i < N; i++) { fwd += D.qav[i] * dt; if (D.qmv[i] < 0) reg -= D.qmv[i] * dt; else { tot += D.qmv[i] * dt; if (i >= ia) atr += D.qmv[i] * dt; } }
    let area = 0; for (let i = 0; i < N; i++) area += (D.lvv[i + 1] - D.lvv[i]) * (D.lvp[i] + D.lvp[i + 1]) / 2;
    const cut = [mc, ao, pk, ac, mo, rf, ia, N].map(i => i * dt); cut[0] = 0; let sum = 0; for (let i = 0; i < N; i++) sum += D.aop[i];
    let grad = 0; for (let i = ao; i < ac; i++) grad = Math.max(grad, D.lvp[i] - D.aop[i]);
    return { cut, ev: { mc: mc * dt, ao: ao * dt, ac: ac * dt, mo: mo * dt }, EDV, ESV, SV: EDV - ESV, FSV: fwd, REG: reg, EF: (EDV - ESV) / EDV, CO: fwd * p.hr / 1000, SBP: mx(D.aop), DBP: mn(D.aop), MAP: sum / N, LVSP: mx(D.lvp), EDP: D.lvp[Math.round(mc)], RVSP: mx(D.rvp), PASP: mx(D.pap), PADP: mn(D.pap), LAPmean: D.lap.reduce((a, b) => a + b) / (N + 1), kick: atr / tot, SW: -area * 1.333e-4, grad };
  }
  /* 收缩末与舒张末压力容积关系 */
  const espvr = (v, con) => con * C.lv.E * (v - C.lv.V0), edpvr = v => C.lv.A * (Math.exp(C.lv.B * (v - C.lv.V0)) - 1);
  const sample = (b, key, t) => { const a = b.D[key], x = ((t % b.T + b.T) % b.T) / b.T * b.N, i = Math.floor(x), f = x - i; return a[i] * (1 - f) + a[Math.min(b.N, i + 1)] * f; };
  return { K, BASE, PRESET, solve, sample, espvr, edpvr, C, V, KB };
})();
if (typeof module !== 'undefined') module.exports = Heart;
