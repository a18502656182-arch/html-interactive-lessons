/* 计算核心：20.0 mL、0.10 mol/L 的 NaOH，滴入同浓度稀盐酸（或水）。25 ℃ 理想稀溶液 */
export const V0 = 20, C = .1, N = 24, DROP = .05, VMAX = 24;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }, lerp = (a, b, t) => a + (b - a) * t;
export function pH(v, acid = true) { const d = (C * V0 - (acid ? C * v : 0)) / (V0 + v), big = (Math.abs(d) + Math.sqrt(d * d + 4e-14)) / 2; return d >= 0 ? 14 + Math.log10(big) : -Math.log10(big) }
/* 酚酞：无色 8.2 — 红 10 附近，取 pK 9.3 */
export const pink = (v, acid = true) => 1 / (1 + 10 ** (1.6 * (9.3 - pH(v, acid)))) * V0 / (V0 + v);
/* 代表粒子：24 份 OH⁻ 对应 20 mL */
export const arrive = k => (k + .5) / N * V0;
export function count(v) { const h = Math.round(v / V0 * N); return { added: h, OH: Math.max(0, N - h), H: Math.max(0, h - N), water: Math.min(N, h), Na: N, Cl: h } }
