/* 矩阵课计算核心。矩阵按行写：[[a,b,c],[d,e,f],[g,h,i]]，向量是列向量，A·v。所有数字都从这里取。
   数学坐标 (x,y,z) z 朝上；场景坐标用 Mx.S([x,y,z]) = [x, z, -y] 换算（保持右手系）。 */
const Mx = (() => {
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], c30 = Math.sqrt(3) / 2, S = ([x, y, z]) => [x, z, -y];
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), ap = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const det = A => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  const col = (A, j) => A.map(r => r[j]), lerp = (A, t) => A.map((r, i) => r.map((x, j) => (i === j ? 1 : 0) * (1 - t) + x * t)), len = v => Math.hypot(...v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* 行最简形，返回秩和核的一组基 */
  function rref(A) { const M = A.map(r => r.slice()), pv = []; let r = 0; for (let c = 0; c < 3 && r < 3; c++) { let k = r; for (let i = r; i < 3; i++) if (Math.abs(M[i][c]) > Math.abs(M[k][c])) k = i; if (Math.abs(M[k][c]) < 1e-9) continue;[M[r], M[k]] = [M[k], M[r]]; const p = M[r][c]; M[r] = M[r].map(x => x / p); for (let i = 0; i < 3; i++) if (i !== r) { const f = M[i][c]; M[i] = M[i].map((x, j) => x - f * M[r][j]); } pv.push(c); r++; } const free = [0, 1, 2].filter(c => !pv.includes(c)); return { rank: r, pivots: pv, kernel: free.map(f => { const v = [0, 0, 0]; v[f] = 1; pv.forEach((c, i) => v[c] = -M[i][f]); return v; }) }; }
  const angle = (u, v) => { const a = len(u), b = len(v); return a < 1e-9 || b < 1e-9 ? null : Math.acos(Math.max(-1, Math.min(1, dot(u, v) / a / b))) * 180 / Math.PI; };
  /* 第 1、2 页可选的矩阵 */
  const PRE = { 拉伸: [[2, 0, 0], [0, 1, 0], [0, 0, 1]], 剪切: [[1, 1, 0], [0, 1, 0], [0, 0, 1]], 旋转90: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], 镜像: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], 综合: [[1, 1, 0], [0, 2, 1], [1, 0, 1]] };
  /* 第 3 页：秩 3、2、1 */
  const RANK = { 3: [[1, 1, 0], [0, 1, 1], [0, 0, 1]], 2: [[1, 0, 1], [0, 1, 1], [1, 1, 2]], 1: [[1, 2, 1], [1, 2, 1], [0.5, 1, 0.5]] };
  /* 第 4 页：先后次序。B 先做，A 后做，合起来是 A·B */
  const PAIR = { 转和拉: { A: [[2, 0, 0], [0, 1, 0], [0, 0, 1]], B: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], a: '沿 x 拉长 2 倍', b: '绕 z 轴转 90°' }, 剪和转: { A: [[1, 1, 0], [0, 1, 0], [0, 0, 1]], B: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], a: '沿 x 剪切', b: '绕 z 轴转 90°' }, 两次拉伸: { A: [[2, 0, 0], [0, 1, 0], [0, 0, 1]], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1.5]], a: '沿 x 拉长 2 倍', b: '沿 z 拉长 1.5 倍' } };
  /* 第 5 页：vec 是 xy 平面里能遇到的特征方向 */
  const EIG = { 对称: { A: [[2, 1, 0], [1, 2, 0], [0, 0, .5]], list: [[3, [1, 1, 0]], [1, [1, -1, 0]], [.5, [0, 0, 1]]], note: '对称矩阵：三个特征方向互相垂直' }, 剪切: { A: [[1, 1, 0], [0, 1, 0], [0, 0, 1]], list: [[1, [1, 0, 0]], [1, [0, 0, 1]]], note: '剪切：xy 平面里只有一个特征方向' }, 旋转: { A: [[c30, -.5, 0], [.5, c30, 0], [0, 0, 1]], list: [[1, [0, 0, 1]]], note: '绕 z 轴转 30°：xy 平面里一个都没有，只有转轴自己不转向' } };
  /* 第 6 页：积木和关卡。按“先做的在前”记次序，合成矩阵 = 后做的乘在左边 */
  const BL = { R: { t: '绕 z 轴转 90°', m: [[0, -1, 0], [1, 0, 0], [0, 0, 1]] }, X: { t: '沿 x 拉长 2 倍', m: [[2, 0, 0], [0, 1, 0], [0, 0, 1]] }, F: { t: '左右翻面（x 变 −x）', m: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]] }, H: { t: '沿 x 剪切', m: [[1, 1, 0], [0, 1, 0], [0, 0, 1]] } };
  const run = seq => seq.reduce((M, k) => mul(BL[k].m, M), I), same = (A, B) => A.every((r, i) => r.every((x, j) => Math.abs(x - B[i][j]) < 1e-9));
  const LV = [{ n: 2, sol: 'RX', hint: '目标的长边沿 x 方向，说明先转、再拉长。' }, { n: 2, sol: 'XR', hint: '目标的长边沿 y 方向，说明先拉长、再转。' }, { n: 3, sol: 'XHF', hint: '先看长度，再看斜不斜，最后看朝向有没有翻过来。' }].map(l => ({ ...l, M: run([...l.sol]) }));
  return { I, S, mul, ap, det, col, lerp, len, dot, rref, angle, PRE, RANK, PAIR, EIG, BL, LV, run, same };
})();
if (typeof module !== 'undefined') module.exports = Mx;
