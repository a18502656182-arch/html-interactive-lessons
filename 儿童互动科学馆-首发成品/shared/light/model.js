/* ==========================================================
   光影模型（3D 版）：理想点光源 + 与幕布平行的不透明薄片
   横坐标 x 向右为正（观众站在灯这一侧看幕布）；深度 d 为离灯平面的距离；
   竖直坐标 y 以道具中心高度为 0，灯的高度偏移为 ly。幕布在 D = 12。
   放大倍数 M = D/d；轮廓上每一点：x' = M·x + (1−M)·L，y' = M·y + (1−M)·ly。
   ========================================================== */
"use strict";
const Shadow = (function () {
  const D = 12, EPS = 1e-9;
  const activeLamps = sc => sc.lamps.filter(l => l.on && !l.covered);
  function shadowOf(l, p) {
    const M = D / p.d, L = l.x, ly = l.y || 0;
    const left = M * (p.x - p.w / 2) + (1 - M) * L, right = M * (p.x + p.w / 2) + (1 - M) * L;
    return { lampId: l.id, propId: p.id, M, left, right, width: right - left, center: M * p.x + (1 - M) * L, cy: (1 - M) * ly, scale: M * p.w };
  }
  function compute(sc) {
    const act = activeLamps(sc), shadows = [];
    act.forEach(l => sc.props.forEach(p => shadows.push(shadowOf(l, p))));
    const xs = [...new Set([-1e6, 1e6].concat(shadows.flatMap(s => [s.left, s.right])))].sort((a, b) => a - b);
    const profile = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a < EPS) continue; const m = (a + b) / 2;
      const by = act.filter(l => shadows.some(s => s.lampId === l.id && m > s.left + EPS && m < s.right - EPS)).map(l => l.id);
      profile.push({ a, b, blocked: by.length, by, light: act.length - by.length });
    }
    const outlines = [];
    profile.forEach(sg => {
      if (!sg.blocked) return; const last = outlines[outlines.length - 1];
      if (last && Math.abs(last.right - sg.a) < EPS) { last.right = sg.b; last.maxBlocked = Math.max(last.maxBlocked, sg.blocked); }
      else outlines.push({ left: sg.a, right: sg.b, maxBlocked: sg.blocked });
    });
    outlines.forEach(o => { o.width = o.right - o.left; o.center = (o.left + o.right) / 2; });
    // 最黑：所有亮着的灯都被挡住的部分（两盏灯时才有意义）
    const darkWidth = act.length > 1 ? profile.filter(s => s.blocked === act.length && Math.abs(s.a) < 1e5 && Math.abs(s.b) < 1e5).reduce((t, s) => t + (s.b - s.a), 0) : null;
    return { lit: act.length, shadows, outlines, profile, darkWidth };
  }
  const r2 = x => Math.round(x * 100) / 100;
  function observe(sc) {
    const c = compute(sc);
    return {
      lit: c.lit, darkWidth: c.darkWidth === null ? null : r2(c.darkWidth),
      outlines: c.outlines.map(o => ({ left: r2(o.left), right: r2(o.right), width: r2(o.width), center: r2(o.center) })),
      shadows: c.shadows.map(s => ({ lampId: s.lampId, propId: s.propId, width: r2(s.width), center: r2(s.center), cy: r2(s.cy) }))
    };
  }
  const f = x => { const r = Math.round(x * 100) / 100; return String(r); };
  function diff(a, b, nm) {
    nm = nm || {}; const ch = [];
    b.lamps.forEach(lb => {
      const la = a.lamps.find(x => x.id === lb.id); if (!la) return; const n = nm[lb.id] || '灯';
      if (Math.abs(la.x - lb.x) > EPS) ch.push({ kind: 'lamp-move', id: lb.id, delta: lb.x - la.x, text: n + (lb.x > la.x ? '向右' : '向左') + '挪了 ' + f(Math.abs(lb.x - la.x)) + ' 格' });
      if (Math.abs((la.y || 0) - (lb.y || 0)) > EPS) ch.push({ kind: 'lamp-height', id: lb.id, delta: (lb.y || 0) - (la.y || 0), text: n + ((lb.y || 0) > (la.y || 0) ? '升高了 ' : '降低了 ') + f(Math.abs((lb.y || 0) - (la.y || 0))) + ' 格' });
      if (la.on !== lb.on) ch.push({ kind: 'lamp-switch', id: lb.id, on: lb.on, text: (lb.on ? '打开了' : '关掉了') + n });
      if (!!la.covered !== !!lb.covered) ch.push({ kind: 'cover', id: lb.id, covered: !!lb.covered, text: (lb.covered ? '用遮片挡住了' : '拿开了') + n + (lb.covered ? '' : '的遮片') });
    });
    b.props.forEach(pb => {
      const pa = a.props.find(x => x.id === pb.id); if (!pa) return; const n = nm[pb.id] || '道具';
      if (Math.abs(pa.d - pb.d) > EPS) ch.push({ kind: 'prop-depth', id: pb.id, delta: pb.d - pa.d, text: n + (pb.d < pa.d ? '挪近了灯' : '挪向了幕布') + '（离灯 ' + f(pa.d) + '→' + f(pb.d) + ' 格）' });
      if (Math.abs(pa.x - pb.x) > EPS) ch.push({ kind: 'prop-x', id: pb.id, delta: pb.x - pa.x, text: n + (pb.x > pa.x ? '向右' : '向左') + '挪了 ' + f(Math.abs(pb.x - pa.x)) + ' 格' });
      if (Math.abs(pa.w - pb.w) > EPS) ch.push({ kind: 'prop-size', id: pb.id, text: (pb.w > pa.w ? '换成了大道具' : '换成了小道具') });
    });
    return { changes: ch, text: ch.map(c => c.text).join('，') };
  }
  return { D, compute, observe, diff, shadowOf, activeLamps };
})();
if (typeof module !== 'undefined') module.exports = Shadow;
