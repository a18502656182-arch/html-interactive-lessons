/* 声学模型（纯函数，不依赖画面）。长度单位：厘米；画面 1 单位 = 5 厘米。
   敲：瓶壁做 n=2 环向振动，瓶内的水附加质量，水越多越慢（两端较硬的薄壳近似）。
   吹：亥姆霍兹共鸣，瓶颈里的一小段空气压着瓶身里的空气弹动，空气越少越快。 */
"use strict";
const AC = (function () {
  const G = { R: 3, bodyH: 14.4, shoulderV: Math.PI * 3.5 / 3 * (9 + 3.6 + 1.44), neckR: 1.2, neckL: 4, shellH: 17.9, wall: .25 };
  const C = 34300, F0 = 1590, MU = (1 * G.R / 2) / (2.5 * G.wall * 1.25);
  const NOTE = { 1: 1046.50, 2: 1174.66, 3: 1318.51, 4: 1396.91, 5: 1567.98 };
  const M = { G, NOTE, MIN: 0.04, MAX: 0.96, SLOW: 400 };
  M.waterShare = x => { const z = x * G.bodyH / G.shellH; return z - Math.sin(2 * Math.PI * z) / (2 * Math.PI); };
  M.tap = x => F0 / Math.sqrt(1 + MU * M.waterShare(x));
  M.airV = x => Math.PI * G.R * G.R * G.bodyH * (1 - x) + G.shoulderV;
  M.blow = x => C / (2 * Math.PI) * Math.sqrt(Math.PI * G.neckR ** 2 / (M.airV(x) * (G.neckL + 1.4 * G.neckR)));
  M.freq = (mode, x) => mode === 'tap' ? M.tap(x) : M.blow(x);
  M.solve = function (mode, f) { let a = M.MIN, b = M.MAX; for (let i = 0; i < 60; i++) { const m = (a + b) / 2, v = M.freq(mode, m); if ((mode === 'tap') === (v > f)) a = m; else b = m; } return (a + b) / 2; };
  M.cents = (f, g) => 1200 * Math.log2(f / g);
  M.range = { tap: [M.tap(M.MAX), M.tap(M.MIN)], blow: [M.blow(M.MIN), M.blow(M.MAX)] };
  /* 0..1：只在同一种玩法里比较高低 */
  M.height = (mode, f) => { const [a, b] = M.range[mode]; return Math.log2(f / a) / Math.log2(b / a); };
  M.order = (mode, levels) => levels.map((x, i) => [i, M.freq(mode, x)]).sort((p, q) => q[1] - p[1]).map(p => p[0]);
  M.PRESET = { stairs: [.15, .33, .51, .69, .87], same: [.5, .5, .5, .5, .5], scale: [1, 2, 3, 4, 5].map(n => M.solve('tap', NOTE[n])) };
  M.PRESET.blowScale = [261.63, 293.66, 329.63, 349.23, 392].map(f => M.solve('blow', f));
  return M;
})();
if (typeof module !== 'undefined') module.exports = AC;
