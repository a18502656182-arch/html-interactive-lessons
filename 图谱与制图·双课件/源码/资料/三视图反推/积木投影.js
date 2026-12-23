/* 积木投影：直接由有无方块判断棱线可见性。1 = 有 */
const Vox = (() => {
  const N = 3, id = (x, y, z) => x + N * (y + N * z), get = (g, x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N && g[id(x, y, z)] ? 1 : 0;
  // 每个视图：列 (u,v) 与深度 d（0 离观察者最近）→ 方块坐标
  const MAP = { V: (u, v, d) => [u, v, N - 1 - d], H: (u, v, d) => [u, N - 1 - d, N - 1 - v], W: (u, v, d) => [d, v, u] };
  function views(g) {
    const O = {}; for (const k in MAP) {
      const at = (u, v, d) => u < 0 || v < 0 || u >= N || v >= N || d < 0 || d >= N ? 0 : get(g, ...MAP[k](u, v, d)), first = (u, v) => { for (let d = 0; d < N; d++) if (at(u, v, d)) return d; return 99; }, vis = new Set(), hid = new Set();
      const test = (a, b, key) => { const fa = first(...a), fb = first(...b); if (fa !== fb) { vis.add(key); return; } for (let d = 0; d <= N; d++) { const q = [at(...a, d - 1), at(...a, d), at(...b, d - 1), at(...b, d)], s = q[0] + q[1] + q[2] + q[3]; if (s === 1 || s === 3 || (s === 2 && q[0] === q[3])) { hid.add(key); return; } } };
      for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) { test([i - 1, j], [i, j], `${i},${j},${i},${j + 1}`); test([j, i - 1], [j, i], `${j},${i},${j + 1},${i}`); } O[k] = { v: vis, h: hid };
    } return O;
  }
  const lines = (S, k, s = 1) => [...S].map(q => { let [a, b, c, d] = q.split(',').map(Number); if (k === 'H') { b -= N; d -= N; } return [a * s, b * s, c * s, d * s]; });   // H 视图的 v 轴取 −z，与零件数据一致
  function score(a, b) { let i = 0, u = 0; for (const k in MAP) for (const q of ['v', 'h']) { for (const x of a[k][q]) { u++; if (b[k][q].has(x)) i++; } for (const x of b[k][q]) if (!a[k][q].has(x)) u++; } return u ? i / u : 1; }
  /* 露在外面的棱 */
  function edges(g, s = 1) { const L = []; for (let x = 0; x <= N; x++) for (let y = 0; y <= N; y++) for (let z = 0; z <= N; z++) for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { if (x + a > N || y + b > N || z + c > N) continue; const q = a ? [get(g, x, y - 1, z - 1), get(g, x, y, z - 1), get(g, x, y - 1, z), get(g, x, y, z)] : b ? [get(g, x - 1, y, z - 1), get(g, x, y, z - 1), get(g, x - 1, y, z), get(g, x, y, z)] : [get(g, x - 1, y - 1, z), get(g, x, y - 1, z), get(g, x - 1, y, z), get(g, x, y, z)], n = q[0] + q[1] + q[2] + q[3]; if (n === 1 || n === 3 || (n === 2 && q[0] === q[3])) L.push(x * s, y * s, z * s, (x + a) * s, (y + b) * s, (z + c) * s); } return L; }
  const make = cut => { const g = new Uint8Array(N ** 3).fill(1); for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) if (cut(x, y, z)) g[id(x, y, z)] = 0; return g; };
  const LV = [
    { n: '一级台阶', g: make((x, y, z) => y === 2 && z >= 1), tip: '左视图最能看出台阶的形状。对着它，把前上方整排切掉。' },
    { n: '台阶加缺口', g: make((x, y, z) => (y === 2 && z === 2) || (x === 2 && y >= 1 && z >= 1)), tip: '先切出前上方的小台阶，再看主视图右边那个线框有多深：宽度要去俯视图量。' },
    { n: '看不见的槽', g: make((x, y, z) => (y === 2 && z === 1) || (x === 0 && y >= 1 && z === 2)), tip: '主视图有虚线，说明后面藏着东西。左视图顶上的凹口告诉你它在哪。' },
    { n: '穿过去的方孔', g: make((x, y, z) => (y === 1 && z === 1) || (y === 2 && z === 2)), tip: '左视图正中的线框四周都连着材料，主视图、俯视图对应两条虚线：这是一个从左到右的通孔。' },
    { n: '综合', g: make((x, y, z) => (x === 1 && y === 2) || (y <= 0 && z === 1) || (x === 2 && y >= 1 && z === 2)), tip: '上面一条前后方向的槽，下面一条左右方向的槽，再加右前方一个角。一次只解释一组线。' }];
  return { N, id, get, views, lines, score, edges, make, LV, MAP };
})(); if (typeof module !== 'undefined') module.exports = Vox;
