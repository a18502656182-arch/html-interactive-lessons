/* ==========================================================
   B 款科学模型：理想直流电源 + 完好导线 + 机械开关 + 简化灯泡
   只比较亮灭。判定方法：
   1) 导线、合上的开关、导电的连接片/材料把端点并成“节点”；
   2) 灯是两个节点之间的负载，用节点电压法解出每盏灯两端有没有电压差；
   3) “看原因”路径 = 与电池同处一个双连通分量的导通边（在某条正极→负极的简单回路上）。
   电流沿整圈连续，不画成“走到灯泡就被用光”。
   灯泡可以被拧下（removed）：拧下后灯座两端之间不导通，等同断路。
   ========================================================== */
"use strict";
const Circuit = (function () {
  const MATERIALS = {
    metal: { name: '金属连接片', conducts: true },
    copper: { name: '裸铜片', conducts: true },
    foil: { name: '铝箔', conducts: true },
    plastic: { name: '干燥塑料片', conducts: false },
    rubber: { name: '干燥橡胶片', conducts: false }
  };
  const T = { battery: ['+', '-'], switch: ['a', 'b'], lamp: ['a', 'b'], link: ['a', 'b'], slot: ['a', 'b'], post: ['p'] };
  const term = (d, t) => d + '.' + t;

  /* 器件自身是否导通（作为导体边） */
  function devConducts(d) {
    if (d.type === 'switch') return !!d.closed;
    if (d.type === 'link') return !d.faulty;
    if (d.type === 'slot') return !!(d.material && MATERIALS[d.material] && MATERIALS[d.material].conducts);
    return false;
  }

  function solve(c) {
    const devs = c.devices, wires = (c.wires || []).concat(c.hidden || []);
    const parent = {};
    const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
    devs.forEach(d => T[d.type].forEach(t => { parent[term(d.id, t)] = term(d.id, t); }));
    wires.forEach(w => { if (parent[w.a] !== undefined && parent[w.b] !== undefined) uni(w.a, w.b); });
    devs.forEach(d => { if (d.type !== 'lamp' && d.type !== 'battery' && d.type !== 'post' && devConducts(d)) uni(term(d.id, 'a'), term(d.id, 'b')); });
    const bat = devs.find(d => d.type === 'battery');
    const lamps = devs.filter(d => d.type === 'lamp');
    const res = { lit: {}, short: false, bypass: [], source: false, nodeOf: x => find(x), active: new Set() };
    lamps.forEach(l => { res.lit[l.id] = false; });
    const P = bat ? find(term(bat.id, '+')) : null, Nn = bat ? find(term(bat.id, '-')) : null;
    if (bat && P === Nn) res.short = true;
    lamps.forEach(l => { if (find(term(l.id, 'a')) === find(term(l.id, 'b'))) res.bypass.push(l.id); });
    if (!bat || bat.faulty || res.short) return res;
    res.source = true;
    // 节点电压：P=1，N=0，未知节点加极小漏电导防止奇异
    const good = lamps.filter(l => !l.faulty && !l.removed);
    const nodes = [...new Set(Object.keys(parent).map(find))].filter(n => n !== P && n !== Nn);
    const idx = {}; nodes.forEach((n, i) => idx[n] = i);
    const n = nodes.length, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    for (let i = 0; i < n; i++) A[i][i] += 1e-9;
    const V = k => k === P ? 1 : k === Nn ? 0 : null;
    good.forEach(l => {
      const a = find(term(l.id, 'a')), b = find(term(l.id, 'b')); if (a === b) return;
      [[a, b], [b, a]].forEach(([x, y]) => {
        if (idx[x] === undefined) return;
        A[idx[x]][idx[x]] += 1;
        if (idx[y] !== undefined) A[idx[x]][idx[y]] -= 1; else A[idx[x]][n] += V(y);
      });
    });
    for (let i = 0; i < n; i++) {                     // 高斯消元
      let pv = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[pv][i])) pv = r;
      [A[i], A[pv]] = [A[pv], A[i]];
      for (let r = 0; r < n; r++) { if (r === i || !A[r][i]) continue; const f = A[r][i] / A[i][i]; for (let k = i; k <= n; k++) A[r][k] -= f * A[i][k]; }
    }
    const volt = k => { const v = V(k); return v !== null ? v : A[idx[k]][n] / A[idx[k]][idx[k]]; };
    good.forEach(l => { const a = find(term(l.id, 'a')), b = find(term(l.id, 'b')); if (a !== b && Math.abs(volt(a) - volt(b)) > 1e-6) res.lit[l.id] = true; });
    res.active = activeEdges(c, res);
    return res;
  }

  /* 找出在某条“正极→负极”简单回路上的边：加一条虚拟边 +↔−，取与它同属一个双连通分量的边 */
  function activeEdges(c, res) {
    const devs = c.devices, bat = devs.find(d => d.type === 'battery');
    const edges = [];
    (c.wires || []).forEach(w => edges.push({ id: 'w:' + w.id, u: w.a, v: w.b }));
    (c.hidden || []).forEach(w => edges.push({ id: 'h:' + w.id, u: w.a, v: w.b }));
    devs.forEach(d => {
      if (d.type === 'lamp' && res.lit[d.id]) edges.push({ id: 'd:' + d.id, u: term(d.id, 'a'), v: term(d.id, 'b') });
      else if (['switch', 'link', 'slot'].includes(d.type) && devConducts(d)) edges.push({ id: 'd:' + d.id, u: term(d.id, 'a'), v: term(d.id, 'b') });
    });
    edges.push({ id: 'virtual', u: term(bat.id, '-'), v: term(bat.id, '+') });
    const adj = {}; edges.forEach((e, i) => { (adj[e.u] = adj[e.u] || []).push([e.v, i]); (adj[e.v] = adj[e.v] || []).push([e.u, i]); });
    const disc = {}, low = {}; let time = 0; const stack = [], out = new Set(); const vi = edges.length - 1;
    function dfs(u, pe) {
      disc[u] = low[u] = ++time;
      for (const [v, ei] of adj[u] || []) {
        if (ei === pe) continue;
        if (disc[v] === undefined) {
          stack.push(ei); dfs(v, ei); low[u] = Math.min(low[u], low[v]);
          if (low[v] >= disc[u]) { const comp = []; let x; do { x = stack.pop(); comp.push(x); } while (x !== ei); if (comp.includes(vi)) comp.forEach(k => out.add(edges[k].id)); }
        } else if (disc[v] < disc[u]) { stack.push(ei); low[u] = Math.min(low[u], disc[v]); }
      }
    }
    Object.keys(adj).forEach(u => { if (disc[u] === undefined) dfs(u, -1); });
    out.delete('virtual');
    return out;
  }

  /* 改动是否合法：不许让电池两极直接相连，也不许绕过灯泡（灯两端被导体连成一点） */
  function check(c) {
    const r = solve(c);
    if (r.short) return { ok: false, why: 'short', msg: '这样会让电不经过灯，直接从电池一头回到另一头。这种接法很危险，已经帮你退回去了。' };
    if (r.bypass.length) return { ok: false, why: 'bypass', msg: '这根线把灯的两头连在了一起，电会绕过灯走。已经帮你退回去了。' };
    return { ok: true, res: r };
  }

  /* 从电池正极出发，顺着已经导通的部分走，找出断开的地方（“查一查”） */
  function trace(c) {
    const devs = c.devices, bat = devs.find(d => d.type === 'battery'); if (!bat) return null;
    const wires = (c.wires || []).concat(c.hidden || []);
    const adj = {}; const add = (a, b, via) => { (adj[a] = adj[a] || []).push([b, via]); (adj[b] = adj[b] || []).push([a, via]); };
    wires.forEach(w => add(w.a, w.b, 'w:' + w.id));
    devs.forEach(d => {
      if (d.type === 'lamp' && !d.faulty && !d.removed) add(term(d.id, 'a'), term(d.id, 'b'), 'd:' + d.id);
      else if (['switch', 'link', 'slot'].includes(d.type) && devConducts(d)) add(term(d.id, 'a'), term(d.id, 'b'), 'd:' + d.id);
    });
    const start = term(bat.id, '+'), goal = term(bat.id, '-');
    const seen = new Set([start]), order = [start], via = new Set(); const q = [start];
    while (q.length) { const u = q.shift(); for (const [v, e] of adj[u] || []) { if (u === goal) continue; via.add(e); if (!seen.has(v)) { seen.add(v); order.push(v); q.push(v); } } }
    if (seen.has(goal)) return { complete: true, reached: [...seen], via: [...via] };
    // 断点：走到的端点里，所在器件另一头没走到、或者本身没接线
    let gap = null;
    for (let i = order.length - 1; i >= 0 && !gap; i--) {
      const t = order[i]; const [dId, tt] = t.split('.'); const d = devs.find(x => x.id === dId);
      const deg = wires.filter(w => w.a === t || w.b === t).length;
      if (d.type === 'switch' && !d.closed) gap = { term: t, kind: 'switch', dev: dId };
      else if (d.type === 'slot' && !devConducts(d)) gap = { term: t, kind: 'slot', dev: dId };
      else if (d.type === 'link' && d.faulty) gap = { term: t, kind: 'link', dev: dId };
      else if (deg === 0 && t !== start) gap = { term: t, kind: 'loose', dev: dId };
    }
    return { complete: false, reached: [...seen], via: [...via], gap };
  }

  /* 两个电路状态之间改变了什么 */
  function diff(a, b, names) {
    const nm = names || {}; const ch = [];
    b.devices.forEach(db => {
      const da = a.devices.find(x => x.id === db.id); if (!da) return; const n = nm[db.id] || db.id;
      if (db.type === 'switch' && !!da.closed !== !!db.closed) ch.push({ kind: 'switch', id: db.id, closed: !!db.closed, text: (db.closed ? '合上了' : '断开了') + n });
      if (db.type === 'slot' && da.material !== db.material) ch.push({ kind: 'material', id: db.id, from: da.material, to: db.material, text: db.material ? '缺口里换成了' + MATERIALS[db.material].name : '取出了缺口里的' + (MATERIALS[da.material] || {}).name });
      if (db.type === 'lamp' && !!da.removed !== !!db.removed) ch.push({ kind: 'remove', id: db.id, removed: !!db.removed, text: (db.removed ? '拧下了' : '装回了') + n });
      if ((da.part || '') !== (db.part || '')) ch.push({ kind: 'part', id: db.id, from: da.part || 'orig', to: db.part || 'orig', text: (db.part === 'spare' ? '换上了备用' : '装回了原来的') + n.replace(/^备用/, '') });
    });
    const sig = w => w.map(x => [x.a, x.b].sort().join('~')).sort().join('|');
    if (sig(a.wires || []) !== sig(b.wires || [])) ch.push({ kind: 'wiring', text: '改了接线' });
    return { changes: ch, text: ch.map(c => c.text).join('，') };
  }
  const wiringSig = c => (c.wires || []).map(x => [x.a, x.b].sort().join('~')).sort().join('|');
  const litCode = (c, ids) => { const r = solve(c); return ids.map(i => r.lit[i] ? '1' : '0').join(''); };

  return { MATERIALS, T, term, solve, check, trace, diff, wiringSig, litCode, devConducts };
})();
if (typeof module !== 'undefined') module.exports = Circuit;
