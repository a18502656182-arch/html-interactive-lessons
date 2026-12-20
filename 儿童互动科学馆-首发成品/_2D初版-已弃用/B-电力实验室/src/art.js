/* ==========================================================
   B 款美术层（可整体替换）：工作台、器件外观、导线样式。
   不含任何电路判定。器件坐标单位与接线板 viewBox（100×66）一致。
   ========================================================== */
"use strict";
const ARTB = {
  W: 100, H: 66,
  wireColors: ['#ff5d5d', '#3d8bff', '#ffc233', '#2ec4a6', '#b072ff', '#ff8a3d', '#4dd0ff', '#ff6fae'],
  matColor: { metal: '#c9d3df', copper: '#e08a4b', foil: '#e8edf3', plastic: '#7fc8ff', rubber: '#3b3f4a' },
  /* 端点相对器件中心的位置 */
  termPos(d, t) {
    const o = { battery: { '+': [0, -13], '-': [0, 13] }, switch: { a: [-8, 0], b: [8, 0] }, lamp: { a: [-7, 6], b: [7, 6] }, link: { a: [-10, 0], b: [10, 0] }, slot: { a: [-10, 0], b: [10, 0] }, post: { p: [0, 0] } }[d.type][t];
    return [d.x + o[0], d.y + o[1]];
  },
  defs() {
    return `
    <radialGradient id="bGlow"><stop offset="0" stop-color="#fff7d1" stop-opacity="1"/><stop offset=".35" stop-color="#ffd76a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient>
    <radialGradient id="bBulbOn" cx=".45" cy=".4"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff1a8"/><stop offset="1" stop-color="#ffc94a"/></radialGradient>
    <radialGradient id="bBulbOff" cx=".38" cy=".35"><stop offset="0" stop-color="#f4f7fb" stop-opacity=".9"/><stop offset=".6" stop-color="#bfc8d6" stop-opacity=".55"/><stop offset="1" stop-color="#8592a8" stop-opacity=".6"/></radialGradient>
    <linearGradient id="bBat" x1="0" x2="1"><stop offset="0" stop-color="#1b7f6d"/><stop offset=".45" stop-color="#2ec4a6"/><stop offset="1" stop-color="#157060"/></linearGradient>
    <linearGradient id="bBatSpare" x1="0" x2="1"><stop offset="0" stop-color="#5a3fb0"/><stop offset=".45" stop-color="#8f74ff"/><stop offset="1" stop-color="#4b3596"/></linearGradient>
    <linearGradient id="bMetal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset=".5" stop-color="#aab6c4"/><stop offset="1" stop-color="#7d8a9b"/></linearGradient>
    <linearGradient id="bBrass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe29a"/><stop offset="1" stop-color="#c58a1c"/></linearGradient>
    <pattern id="peg" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".38" fill="rgba(255,255,255,.07)"/></pattern>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".35"/></filter>`;
  },
  board() {
    const g = K.svg('g', { class: 'board-bg' });
    g.appendChild(K.svg('rect', { x: .5, y: .5, width: 99, height: 65, rx: 4, fill: '#173042', stroke: '#0e1f2c', 'stroke-width': 1 }));
    g.appendChild(K.svg('rect', { x: .5, y: .5, width: 99, height: 65, rx: 4, fill: 'url(#peg)' }));
    return g;
  },
  label(x, y, text, color) { return K.svg('text', { x, y, 'font-size': 3.3, 'text-anchor': 'middle', fill: color || '#cfe6f2', 'font-weight': 800, class: 'dev-label' }, text); },
  battery(d, o) {
    const g = K.svg('g', { transform: `translate(${d.x} ${d.y})` });
    const spare = d.part === 'spare';
    g.appendChild(K.svg('rect', { x: -6.5, y: -11, width: 13, height: 22, rx: 3, fill: spare ? 'url(#bBatSpare)' : 'url(#bBat)', stroke: '#0b3b33', 'stroke-width': .5 }));
    g.appendChild(K.svg('rect', { x: -3, y: -13, width: 6, height: 2.4, rx: .8, fill: 'url(#bMetal)' }));
    g.appendChild(K.svg('rect', { x: -6.5, y: 3, width: 13, height: 8, rx: 0, fill: 'rgba(0,0,0,.18)' }));
    g.appendChild(K.svg('text', { x: 0, y: -4.2, 'font-size': 5.5, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 900 }, '+'));
    g.appendChild(K.svg('text', { x: 0, y: 9.4, 'font-size': 5.5, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 900 }, '−'));
    g.appendChild(K.svg('text', { x: 0, y: 2.1, 'font-size': 2.6, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.85)', 'font-weight': 800 }, spare ? '备用' : '电池'));
    if (o && o.reveal && d.faulty) g.appendChild(ARTB.badX(0, 0));
    return g;
  },
  switchDev(d, o) {
    const g = K.svg('g', { transform: `translate(${d.x} ${d.y})`, class: 'sw' + (d.closed ? ' on' : '') });
    g.appendChild(K.svg('rect', { x: -10.5, y: -3.4, width: 21, height: 7.4, rx: 2.4, fill: '#24485e', stroke: '#0e2433', 'stroke-width': .5 }));
    g.appendChild(K.svg('circle', { cx: -7.6, cy: 0, r: 1.6, fill: 'url(#bBrass)' }));
    g.appendChild(K.svg('circle', { cx: 7.6, cy: 0, r: 1.6, fill: 'url(#bBrass)' }));
    const ang = d.closed ? 0 : -32;
    g.appendChild(K.svg('g', { transform: `translate(-7.6 0) rotate(${ang})`, class: 'lever' },
      K.svg('rect', { x: 0, y: -1, width: 15.6, height: 2, rx: 1, fill: 'url(#bMetal)', stroke: '#5e6b7c', 'stroke-width': .3 }),
      K.svg('rect', { x: 12.2, y: -2.3, width: 4.2, height: 4.6, rx: 1.4, fill: d.closed ? '#2ec4a6' : '#ff7a59' })));
    g.appendChild(K.svg('text', { x: 0, y: 7.6, 'font-size': 2.7, 'text-anchor': 'middle', fill: d.closed ? '#9ff0dc' : '#ffc1ae', 'font-weight': 800 }, d.closed ? '合上' : '断开'));
    return g;
  },
  lamp(d, lit, o) {
    const g = K.svg('g', { transform: `translate(${d.x} ${d.y})`, class: 'lamp' + (lit ? ' lit' : '') });
    if (lit) g.appendChild(K.svg('circle', { cx: 0, cy: -3, r: 13, fill: 'url(#bGlow)', class: 'glow' }));
    g.appendChild(K.svg('rect', { x: -8.5, y: 3.6, width: 17, height: 4.6, rx: 1.6, fill: '#24485e', stroke: '#0e2433', 'stroke-width': .5 }));
    g.appendChild(K.svg('rect', { x: -3.4, y: .6, width: 6.8, height: 3.6, rx: .8, fill: 'url(#bMetal)' }));
    g.appendChild(K.svg('circle', { cx: 0, cy: -4, r: 5.6, fill: lit ? 'url(#bBulbOn)' : 'url(#bBulbOff)', stroke: lit ? '#ffcf4d' : '#9aa6b8', 'stroke-width': .45 }));
    g.appendChild(K.svg('path', { d: 'M-1.8 .6 L-1.2 -4 Q0 -6.2 1.2 -4 L1.8 .6', fill: 'none', stroke: lit ? '#ff9d1c' : '#6c7485', 'stroke-width': .5 }));
    if (d.part === 'spare') g.appendChild(K.svg('text', { x: 0, y: -10.8, 'font-size': 2.4, 'text-anchor': 'middle', fill: '#c9b8ff', 'font-weight': 800 }, '备用'));
    if (o && o.reveal && d.faulty) g.appendChild(ARTB.badX(0, -4));
    return g;
  },
  linkDev(d, o) {
    const g = K.svg('g', { transform: `translate(${d.x} ${d.y})` });
    g.appendChild(K.svg('rect', { x: -12, y: -3.6, width: 24, height: 7.2, rx: 2.4, fill: '#24485e', stroke: '#0e2433', 'stroke-width': .5 }));
    g.appendChild(K.svg('rect', { x: -9.2, y: -1.3, width: 18.4, height: 2.6, rx: .9, fill: d.part === 'spare' ? '#c9b8ff' : 'url(#bMetal)', stroke: '#5e6b7c', 'stroke-width': .3 }));
    if (o && o.reveal && d.faulty) { g.appendChild(K.svg('path', { d: 'M-.6 -1.6 L.8 -.2 L-.8 .4 L.6 1.7', fill: 'none', stroke: '#ff3b3b', 'stroke-width': .7 })); g.appendChild(ARTB.badX(0, -5.4)); }
    return g;
  },
  slotDev(d, o) {
    const g = K.svg('g', { transform: `translate(${d.x} ${d.y})` });
    g.appendChild(K.svg('rect', { x: -12, y: -4, width: 24, height: 8, rx: 2.4, fill: '#24485e', stroke: '#0e2433', 'stroke-width': .5 }));
    g.appendChild(K.svg('rect', { x: -10, y: -2.4, width: 4, height: 4.8, rx: 1, fill: 'url(#bBrass)' }));
    g.appendChild(K.svg('rect', { x: 6, y: -2.4, width: 4, height: 4.8, rx: 1, fill: 'url(#bBrass)' }));
    if (d.material) {
      const c = ARTB.matColor[d.material] || '#ccc';
      g.appendChild(K.svg('rect', { x: -7.4, y: -1.6, width: 14.8, height: 3.2, rx: d.material === 'rubber' ? 1.4 : .6, fill: c, stroke: 'rgba(0,0,0,.35)', 'stroke-width': .3, opacity: d.material === 'plastic' ? .85 : 1 }));
      if (d.material === 'foil') g.appendChild(K.svg('path', { d: 'M-6 0 l2 -1 l2 1.2 l2 -1 l2 1.1 l2 -1 l2 .9', fill: 'none', stroke: '#aab4c0', 'stroke-width': .3 }));
    } else g.appendChild(K.svg('text', { x: 0, y: 1, 'font-size': 2.4, 'text-anchor': 'middle', fill: '#7fa3b8' }, '缺口'));
    return g;
  },
  post(d) {
    const g = K.svg('g', { transform: `translate(${d.x} ${d.y})` });
    g.appendChild(K.svg('circle', { r: 3.2, fill: '#24485e', stroke: '#0e2433', 'stroke-width': .5 }));
    return g;
  },
  badX(x, y) {
    const g = K.svg('g', { transform: `translate(${x} ${y})` });
    g.appendChild(K.svg('circle', { r: 2.6, fill: '#ff3b3b', stroke: '#fff', 'stroke-width': .5 }));
    g.appendChild(K.svg('path', { d: 'M-1.1 -1.1 L1.1 1.1 M1.1 -1.1 L-1.1 1.1', stroke: '#fff', 'stroke-width': .6 }));
    return g;
  },
  wirePath(a, b, i) {
    const [x1, y1] = a, [x2, y2] = b; const dx = x2 - x1, dy = y2 - y1; const L = Math.hypot(dx, dy);
    const sag = Math.min(9, 2 + L * .14) * (i % 2 ? 1 : -1) * .6;
    const mx = (x1 + x2) / 2 - dy / L * sag, my = (y1 + y2) / 2 + dx / L * sag + Math.min(5, L * .08);
    return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  }
};
