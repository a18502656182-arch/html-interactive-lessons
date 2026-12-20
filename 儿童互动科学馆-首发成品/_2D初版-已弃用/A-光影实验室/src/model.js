/* ==========================================================
   A 款科学模型：理想点光源 + 与幕布平行的不透明薄片
   坐标：横坐标 x 向右为正；灯平面在深度 0，幕布在深度 D=12。
   放大倍数 M = D/d；影宽 = M·w；影心 = M·x + (1−M)·L。
   轮廓上每一点都遵守 x' = M·x + (1−M)·L（竖直方向以灯高为基准同理）。
   本文件只做计算，不依赖页面。实验台、挑战、案件照片共用这一个计算器。
   ========================================================== */
"use strict";
const Shadow = (function () {
  const D = 12;
  const EPS = 1e-9;

  /* 当前真正在发光的灯：开着且出光口没被遮住 */
  function activeLamps(scene) { return scene.lamps.filter(l => l.on && !l.covered); }

  function shadowOf(lamp, prop) {
    const M = D / prop.d, L = lamp.x;
    const left = M * (prop.x - prop.w / 2) + (1 - M) * L;
    const right = M * (prop.x + prop.w / 2) + (1 - M) * L;
    return { lampId: lamp.id, propId: prop.id, M, left, right, center: M * prop.x + (1 - M) * L, width: right - left, scale: M * prop.w };
  }

  /* 主计算：返回每盏灯的影子、合并后的轮廓、亮度分段 */
  function compute(scene) {
    const act = activeLamps(scene);
    const shadows = [];
    act.forEach(l => scene.props.forEach(p => shadows.push(shadowOf(l, p))));
    // 亮度分段：在灯高这一条水平线上，统计每段被几盏灯挡住
    const xs = new Set([-1e6, 1e6]);
    shadows.forEach(s => { xs.add(s.left); xs.add(s.right); });
    const pts = [...xs].sort((a, b) => a - b);
    const profile = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]; if (b - a < EPS) continue;
      const m = (a + b) / 2;
      const blockedBy = act.filter(l => shadows.some(s => s.lampId === l.id && m > s.left + EPS && m < s.right - EPS)).map(l => l.id);
      profile.push({ a, b, blocked: blockedBy.length, by: blockedBy, light: act.length - blockedBy.length });
    }
    // 轮廓：至少被一盏灯挡住的连续区域（设备只看得到这些轮廓）
    const outlines = [];
    profile.forEach(seg => {
      if (seg.blocked === 0) return;
      const last = outlines[outlines.length - 1];
      if (last && Math.abs(last.right - seg.a) < EPS) { last.right = seg.b; last.maxBlocked = Math.max(last.maxBlocked, seg.blocked); }
      else outlines.push({ left: seg.a, right: seg.b, maxBlocked: seg.blocked });
    });
    outlines.forEach(o => { o.width = o.right - o.left; o.center = (o.left + o.right) / 2; });
    return { lit: act.length, lampsOn: scene.lamps.filter(l => l.on).length, shadows, outlines, profile };
  }

  /* 给读数用：四舍五入到 0.01，避免浮点噪声 */
  const r2 = x => Math.round(x * 100) / 100;
  function observe(scene) {
    const c = compute(scene);
    return {
      lit: c.lit,
      outlines: c.outlines.map(o => ({ left: r2(o.left), right: r2(o.right), width: r2(o.width), center: r2(o.center), dark: o.maxBlocked })),
      shadows: c.shadows.map(s => ({ lampId: s.lampId, propId: s.propId, width: r2(s.width), center: r2(s.center), left: r2(s.left), right: r2(s.right) }))
    };
  }

  /* 两个场景之间改变了什么（用于解释和对比卡） */
  function diff(a, b, names) {
    const changes = [];
    const nm = names || {};
    b.lamps.forEach(lb => {
      const la = a.lamps.find(x => x.id === lb.id); const n = nm[lb.id] || '灯';
      if (!la) { changes.push({ key: 'lamp+' + lb.id, kind: 'lamp-add', text: '加了' + n }); return; }
      if (Math.abs(la.x - lb.x) > EPS) changes.push({ key: 'lampx:' + lb.id, kind: 'lamp-move', id: lb.id, delta: lb.x - la.x, from: la.x, to: lb.x, text: n + (lb.x > la.x ? '向右' : '向左') + '挪了 ' + fmtN(Math.abs(lb.x - la.x)) + ' 格' });
      if (la.on !== lb.on) changes.push({ key: 'lampon:' + lb.id, kind: 'lamp-switch', id: lb.id, on: lb.on, text: (lb.on ? '打开了' : '关掉了') + n });
      if (!!la.covered !== !!lb.covered) changes.push({ key: 'cover:' + lb.id, kind: 'cover', id: lb.id, covered: !!lb.covered, text: (lb.covered ? '用遮片挡住了' : '拿开了') + n + (lb.covered ? '的出光口' : '的遮片') });
    });
    b.props.forEach(pb => {
      const pa = a.props.find(x => x.id === pb.id); const n = nm[pb.id] || '道具';
      if (!pa) { changes.push({ key: 'prop+' + pb.id, kind: 'prop-add', text: '放上了' + n }); return; }
      if (Math.abs(pa.d - pb.d) > EPS) changes.push({ key: 'propd:' + pb.id, kind: 'prop-depth', id: pb.id, delta: pb.d - pa.d, from: pa.d, to: pb.d, text: n + (pb.d < pa.d ? '挪近了灯' : '挪向了幕布') + '（离灯 ' + fmtN(pa.d) + '→' + fmtN(pb.d) + ' 格）' });
      if (Math.abs(pa.x - pb.x) > EPS) changes.push({ key: 'propx:' + pb.id, kind: 'prop-x', id: pb.id, delta: pb.x - pa.x, from: pa.x, to: pb.x, text: n + (pb.x > pa.x ? '向右' : '向左') + '挪了 ' + fmtN(Math.abs(pb.x - pa.x)) + ' 格' });
      if (Math.abs(pa.w - pb.w) > EPS) changes.push({ key: 'propw:' + pb.id, kind: 'prop-size', id: pb.id, from: pa.w, to: pb.w, text: (pb.w > pa.w ? '换成了大道具' : '换成了小道具') + '（宽 ' + fmtN(pa.w) + '→' + fmtN(pb.w) + ' 格）' });
    });
    return { changes, text: changes.map(c => c.text).join('，') };
  }
  function fmtN(x) { const r = Math.round(x * 100) / 100; return Number.isInteger(r) ? String(r) : String(r); }

  return { D, compute, observe, diff, shadowOf, activeLamps };
})();
if (typeof module !== 'undefined') module.exports = Shadow;
