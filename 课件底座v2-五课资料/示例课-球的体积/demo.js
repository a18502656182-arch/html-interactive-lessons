/* 示例课：一页，演示底座的标准写法。新课照这个结构写。 */
(() => {
  const { V3, h2, sec, p, tip, fx, int, kv, btn, two, slider, seg, clamp, tween } = K, R = 3, EX = 4 / 3 * Math.PI * R ** 3;
  const mat = { por: M.porcelain(), cut: M.cut(), gold: M.gold(), ink: M.ink(), sheet: M.sheet() };           // 材质建一次，反复用
  const S = { n: 10, k: 4, gap: 0 }; let G = null;
  const at = i => { const d = 2 * R / S.n, x = -R + (i + .5) * d; return { x, d, r: Math.sqrt(R * R - x * x) }; }, sum = () => { let s = 0; for (let i = 0; i < S.n; i++) { const q = at(i); s += Math.PI * q.r ** 2 * q.d; } return s; };
  function draw() {                                                             // 只在数据变化时重建几何
    if (G) { K.disposeAll(G); G.removeFromParent(); } G = new THREE.Group(); K.root.add(G); S.k = clamp(S.k, 0, S.n - 1);
    for (let i = 0; i < S.n; i++) { const q = at(i), hot = i === S.k, m = M.mesh(M.washer(0, q.r, q.d * .985), hot ? mat.cut : mat.por, G); m.position.x = q.x - q.d / 2 + (i - (S.n - 1) / 2) * S.gap * .32; m.userData.i = i; }
    M.mesh(M.rod([-R - 1.2 - S.gap * S.n * .16, 0, 0], [R + 1.4 + S.gap * S.n * .16, 0, 0], .045), mat.gold, G); K.floor.position.y = -R - .02; K.touch();
  }
  const g2 = () => K.chart(190, (g, w, h) => { const s = Math.min(w / 8, h / 7), X = x => w / 2 + x * s, Y = y => h / 2 - y * s; g.strokeStyle = 'rgba(28,35,38,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(-3.8), Y(0)); g.lineTo(X(3.8), Y(0)); g.moveTo(X(0), Y(-3.3)); g.lineTo(X(0), Y(3.3)); g.stroke(); const q = at(S.k); g.fillStyle = 'rgba(201,63,40,.85)'; g.fillRect(X(q.x - q.d / 2), Y(q.r), q.d * s, 2 * q.r * s); g.strokeStyle = '#1c2326'; g.lineWidth = 2.2; g.beginPath(); g.arc(X(0), Y(0), R * s, 0, 7); g.stroke(); });
  K.start({
    key: 'kj.demo.sphere.v1', about: '<p>示例课，演示底座的结构。</p>', credit: '',
    pages: { disc: { t: "切成薄片", init() { G = null; draw(); K.view({ th: .62, ph: 1.12, tg: [0, 0, 0], r: 3.5, w: 4.7 }, false);
        K.labels([{ t: '半径 <b>√(9−x²)</b>', p: () => { const q = at(S.k); return new V3(q.x + (S.k - (S.n - 1) / 2) * S.gap * .32, q.r, 0); }, side: 'l' }, { t: '厚 <b>Δx</b>', p: () => { const q = at(S.k); return new V3(q.x + (S.k - (S.n - 1) / 2) * S.gap * .32, -q.r * .7, q.r * .7); }, side: 'r' }]); },
      tap(e) { const h = K.pick(e, G.children.filter(o => o.userData.i != null))[0]; if (h) { S.k = h.object.userData.i; draw(); K.build(); } },
      tools: () => [slider({ id: 'n', label: '片数', min: 4, max: 60, step: 1, value: S.n, c: '#c93f28', on: v => { S.n = v; draw(); } }), btn(S.gap ? '合拢' : '拉开看', () => { const a = S.gap, b = a ? 0 : 1; tween(.7, t => { S.gap = a + (b - a) * t; draw(); }, () => K.build()); }, '', 'gap')],
      panel: () => [h2('01', '切得越薄，越接近真的'), p('每一片都近似一个<b>圆柱</b>：底面积乘厚度。'), g2(), fx('Δ<em>V</em> ≈ π(9 − <em>x</em>²)Δ<em>x</em>'), kv([['薄片加起来', () => sum().toFixed(3), 'hl'], ['真实体积', () => EX.toFixed(3)], ['相差', () => ((sum() / EX - 1) * 100).toFixed(2) + ' %']]), fx('<em>V</em> = ' + int('−3', '3', 'π(9 − <em>x</em>²)d<em>x</em> = 36π')), tip('点任意一片，看它的半径。')] } },
    quiz: [{ q: '薄片越多，加起来的体积会怎样？', o: ['越来越接近真实体积', '越来越大，没有尽头', '不变', '变成 0'], a: 0, go: 'disc', e: '片数越多，每片和真实形状的差别越小，总和趋向定积分的值。' }]
  });
})();
