/* 化学模型：画面、图解、读数都从这里取数。全部是状态的纯函数，可以任意倒退 */
import { clamp, smooth, lerp } from '../engine/util.js';
/* 第 2 步：硫在三种液体里剩下的固体比例。水几乎不溶，酒精只溶一点，二硫化碳全部溶解 */
export const SOLV = [{ k: 'water', n: '水', f: 'H₂O', r: '难溶', max: 0 }, { k: 'eth', n: '酒精', f: 'C₂H₅OH', r: '微溶', max: .06 }, { k: 'cs2', n: '二硫化碳', f: 'CS₂', r: '易溶', max: 1 }];
export const solid = (i, u) => 1 - SOLV[i].max * smooth(.08, .92, u);
/* 第 3 步：o 为氧气体积分数，空气 0.21。火焰颜色、亮度和大小；产物只有 SO2 */
export const flame = o => { const k = clamp((o - .21) / .79); return { k, col: [lerp(.28, .36, k), lerp(.46, .30, k), 1], bright: lerp(.5, 2.4, k), h: lerp(2.0, 4.6, k) } };
/* 第 4 步：红热从一端向另一端推进，x 取 -1～1，返回 { glow 红热, done 已反应 } */
export const front = (x, u) => { const p = lerp(-1.25, 1.35, smooth(.12, .95, u)) * (u > .12 ? 1 : 1); return { glow: u < .12 ? smooth(-.72, -1, x) * smooth(0, .12, u) : Math.exp(-Math.pow((x - p) / .17, 2)) * smooth(1, .93, u), done: u < .12 ? 0 : smooth(x - .02, x + .16, p) } };
export const METAL = { Fe: { n: '铁粉', eq: 'Fe + S = FeS', p: 'FeS', v: '+2', cl: 'FeCl₃', cv: '+3', r: [7, 4], mix: '7 : 4' }, Cu: { n: '铜粉', eq: '2Cu + S = Cu₂S', p: 'Cu₂S', v: '+1', cl: 'CuCl₂', cv: '+2', r: [4, 1], mix: '4 : 1' } };
/* 第 5 步：试管里液面高度占比（留有空气，升不满）与溶液 pH。Ka1 取 1.4×10⁻² */
export const rise = u => .06 + .80 * (1 - Math.exp(-4.2 * u)) / (1 - Math.exp(-4.2));
export const KA = .014, conc = u => .0409 * smooth(0, 1, (rise(u) - .06) / .80) ; export const pHof = c => c < 1e-7 ? 7 : -Math.log10((-KA + Math.sqrt(KA * KA + 4 * KA * c)) / 2);
/* 第 6 步：课件给出的实测数据（小时, pH），其间线性插值；被氧化的比例按 pH 降幅示意 */
export const AGE = [[0, 4.70], [1, 4.62], [2, 4.56], [4, 4.55], [8, 4.55]]; export const agePH = h => { for (let i = 1; i < AGE.length; i++) if (h <= AGE[i][0]) return lerp(AGE[i - 1][1], AGE[i][1], (h - AGE[i - 1][0]) / (AGE[i][0] - AGE[i - 1][0])); return 4.55 }; export const oxid = h => clamp((4.70 - agePH(h)) / .15);
/* 第 7 步：u 0～0.45 通入气体，0.55～1 加热。返回两支试管红色的深浅 */
export const dye = u => { const g = smooth(.03, .42, u), h = smooth(.62, .95, u); return { so2: (1 - g) + g * h * .92, cl: 1 - g, hot: smooth(.5, .62, u), g } };
/* 第 8 步：五支试管同时通入 SO2，g 为通入量 0～1 */
export const FIVE = [
  { k: 'kmno4', n: '酸性 KMnO₄', c0: '#7a1f8a', c1: '#f3f6f5', t: .42, p: '紫红色褪去', s: '还原性', eq: '5SO₂ + 2MnO₄⁻ + 2H₂O = 2Mn²⁺ + 5SO₄²⁻ + 4H⁺' },
  { k: 'pinhong', n: '品红', c0: '#e0206c', c1: '#f6f4f5', t: .30, p: '红色褪去', s: '漂白性', eq: 'SO₂ 与品红生成不稳定的无色物质' },
  { k: 'naoh', n: '酚酞 + NaOH', c0: '#e8408f', c1: '#f4f6f6', t: .50, p: '红色褪去', s: '酸性氧化物', eq: 'SO₂ + 2NaOH = Na₂SO₃ + H₂O' },
  { k: 'litmus', n: '紫色石蕊', c0: '#6a4a9c', c1: '#d23a46', t: .24, p: '变红，不褪色', s: '酸性氧化物', eq: 'SO₂ + H₂O ⇌ H₂SO₃' },
  { k: 'br2', n: '溴水', c0: '#d98a1e', c1: '#f6f5f0', t: .60, p: '橙色褪去', s: '还原性', eq: 'SO₂ + Br₂ + 2H₂O = H₂SO₄ + 2HBr' }];
export const tubeK = (i, g) => smooth(FIVE[i].t * .35, FIVE[i].t * 1.35, g);
/* 第 9 步：ratio 为 H2S 与 SO2 的体积比，共 12 份分子。恰好反应为 2∶1 */
export const mixS = (u, ratio) => { const so = 12 / (1 + ratio), hs = 12 - so, x = Math.min(so, hs / 2) * smooth(.08, .95, u); const n = Math.floor(x + 1e-6); return { w: [so - n, hs - 2 * n, 3 * n], so2: so - x, h2s: hs - 2 * x, s: 3 * x, h2o: 2 * x, left: Math.abs(so - hs / 2) < 1e-6 ? '' : so > hs / 2 ? 'SO₂' : 'H₂S', x } };
/* 第 10 步：2SO2 + O2 ⇌ 2SO3。16 个 SO2、8 个 O2，平衡时约 12 个 SO3；没有催化剂时几乎不动 */
export const NSO2 = 16, EQ = 12; export const equil = (t, cat) => { const k = cat ? 1 - Math.exp(-5.2 * t) : .04 * t, so3 = EQ * k / (cat ? 1 - Math.exp(-5.2) : 1); return { so3, so2: NSO2 - so3, o2: (NSO2 - so3) / 2, vf: cat ? 1 - .5 * k : .04, vr: cat ? .5 * k : .0 } };
/* 湖水的 pH：第 5 步随酸雨下降（示意），第 6 步接着课件的放置数据，治理后回升（示意） */
export const townPH = s => s.set === 'rise' ? lerp(6.80, 4.70, smooth(.66, 1, s.rise)) : s.set === 'age' ? agePH(s.hours) : s.set === 'fgd' || s.fgd ? lerp(4.55, 6.20, smooth(.45, 1, s.fgd)) : lerp(6.80, 4.55, smooth(.8, 1, s.run ?? 1));
/* 第 2 步：熔硫槽的温度，约 113 ℃ 开始熔化 */
export const meltT = u => u < .3 ? lerp(20, 113, u / .3) : u < .85 ? lerp(113, 119, (u - .3) / .55) : lerp(119, 140, (u - .85) / .15);
/* 第 11 步：路径 0～4 */
export const PATH = ['S', 'SO₂', 'H₂SO₃', 'H₂SO₄'];
