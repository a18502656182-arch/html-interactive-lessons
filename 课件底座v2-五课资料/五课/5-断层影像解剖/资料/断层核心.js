/* 断层影像课计算核心，依赖同目录的 断层数据.js（CT）和底座的 F。
   场景坐标：x 朝右 = 病人的左侧；y 朝上 = 头侧；z 朝向观众 = 病人的前面。1 个单位 = 40 毫米。
   层号 k：0 在最下（上腹），190 在最上（颈部），每层 1.5 毫米。 */
const Ax = (() => {
  const [W, H, D] = CT.dim, S = CT.size, id = n => CT.names.findIndex(x => x[0] === n) + 1, name = i => i ? CT.names[i - 1][0] : '', color = n => (CT.names[id(n) - 1] || [])[1];
  const y = k => ((k + .5) / H - .5) * S[1], k = y => Math.max(0, Math.min(H - 1, Math.floor((y / S[1] + .5) * H))), pos = (ix, iy, iz) => [((ix + .5) / W - .5) * S[0], y(iy), ((iz + .5) / D - .5) * S[2]];
  /* 某一层里某个结构的各个连通块（≥ min 个像素）：[{n 像素数, p:[场景坐标，块里最靠中心的一点]}]，从大到小 */
  function blobs(ky, nm, min = 20) { const L = CT.volume().lab, t = typeof nm === 'number' ? nm : id(nm), at = (x, z) => L[x + W * (ky + H * z)] === t, seen = new Uint8Array(W * D), out = []; for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const o = x + z * W; if (seen[o] || !at(x, z)) continue; const q = [o]; seen[o] = 1; for (let i = 0; i < q.length; i++) { const a = q[i] % W, b = q[i] / W | 0; for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (u >= 0 && v >= 0 && u < W && v < D && !seen[u + v * W] && at(u, v)) { seen[u + v * W] = 1; q.push(u + v * W); } } if (q.length < min) continue; const m = new Map(q.map(o => [o, 0])); let cur = q, d = 0, best = q[0]; while (cur.length) { d++; const nx = []; for (const o of cur) if ([o + 1, o - 1, o + W, o - W].some(e => !m.has(e) || (m.get(e) && m.get(e) < d))) { nx.push(o); } if (!nx.length) break; nx.forEach(o => m.set(o, d)); best = nx[nx.length >> 1]; cur = cur.filter(o => !m.get(o)); } out.push({ n: q.length, p: pos(best % W, ky, best / W | 0) }); } return out.sort((a, b) => b.n - a.n); }
  /* 点中的位置 → CT 值和结构名。r 像素内有目标结构也算点中 */
  const hit = (p, nm, r = 3) => { const L = CT.volume().lab, t = id(nm), x = Math.floor((p[0] / S[0] + .5) * W), ky = k(p[1]), z = Math.floor((p[2] / S[2] + .5) * D); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r && L[x + a + W * (ky + H * (z + b))] === t) return true; return false; };
  /* 窗位 WL、窗宽 WW（HU） */
  const WIN = { 纵隔窗: [40, 400], 肺窗: [-600, 1500], 骨窗: [400, 1800] };
  /* 七个标准层面 */
  const PL = [{ k: 160, t: '胸廓入口', see: ['气管', '食管', '左锁骨下动脉', '锁骨', '椎骨'] }, { k: 130, t: '主动脉弓', see: ['主动脉', '上腔静脉', '气管', '食管', '椎骨'] }, { k: 112, t: '气管杈下方', see: ['气管', '主动脉', '肺动脉', '上腔静脉', '食管'] }, { k: 106, t: '肺动脉分叉', see: ['肺动脉', '主动脉', '上腔静脉', '食管', '右肺下叶'] }, { k: 64, t: '心腔', see: ['心脏', '主动脉', '食管', '右肺中叶', '椎骨'] }, { k: 22, t: '肝脾胃', see: ['肝', '脾', '胃', '主动脉', '椎骨'] }, { k: 4, t: '右肾上极', see: ['肝', '右肾', '脾', '胰腺', '下腔静脉'] }];
  /* 第 6 页：在指定层面里点出指定结构 */
  const TASK = [{ k: 22, n: '肝', hint: '最大的一块实质器官，在病人的右侧，也就是画面的左边。' }, { k: 22, n: '脾', hint: '在病人的左后方，贴着肋骨。' }, { k: 64, n: '食管', hint: '夹在心脏后面、脊柱前面，降主动脉的右前方，很小。' }, { k: 64, n: '主动脉', hint: '降主动脉紧贴椎体的左前方，圆形，很亮。' }, { k: 112, n: '上腔静脉', hint: '在升主动脉的右侧，圆形。' }, { k: 106, n: '肺动脉', hint: '像一个横放的“人”字，绕过升主动脉的左后方。' }, { k: 130, n: '气管', hint: '黑色的圆，里面全是空气，在脊柱前面。' }, { k: 4, n: '右肾', hint: '在肝的后内侧、脊柱旁边，造影剂让它很亮。' }];
  return { W, H, D, id, name, color, y, k, pos, blobs, hit, WIN, PL, TASK, mm: k => k * CT.mm, level: k => CT.level[k] };
})();
