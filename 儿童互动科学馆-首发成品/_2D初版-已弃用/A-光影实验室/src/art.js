/* ==========================================================
   A 款美术层（可整体替换）
   只定义颜色、剪影形状和装置外观；不含任何科学计算或关卡规则。
   剪影坐标：宽度归一为 1，灯高处（y=0）正好最宽，y 向下为正。
   ========================================================== */
"use strict";
const ART = {
  colors: {
    cloth: '#2b2540', clothLit: '#ffe9bf', clothGrain: 'rgba(255,255,255,.035)',
    lampWarm: '#ffd58a', shadowEdge: 'rgba(30,20,50,.55)', ruler: '#f7e6c4', rulerDim: 'rgba(247,230,196,.45)',
    measure: '#ffc24b', center: '#3ec7b4', ghost: '#9fd8ff', record: '#9fb4d8', recordBg: '#1d2a44',
    coneL: '255,206,120', coneR: '255,206,120', coneC: '255,206,120',
    wedge: 'rgba(20,14,38,.55)', ray: '#ffcf6e', grid: 'rgba(255,255,255,.06)', grid5: 'rgba(255,255,255,.12)',
    prop: '#ff8f6b', propBig: '#ff6f91', propEdge: '#7a2e3d', rail: 'rgba(255,255,255,.28)'
  },
  /* 剪影部件（每个部件单独填充，避免路径环绕方向问题） */
  bunnyParts() {
    return [
      { t: 'circle', cx: 0, cy: 0, r: 0.5 },                                   // 头：灯高处最宽 = 1
      { t: 'ellipse', cx: -0.2, cy: -0.53, rx: 0.1, ry: 0.24, rot: -14 },        // 左耳
      { t: 'ellipse', cx: 0.2, cy: -0.53, rx: 0.1, ry: 0.24, rot: 14 },          // 右耳
      { t: 'rect', x: -0.035, y: 0.42, w: 0.07, h: 0.43 },                        // 小木棍
      { t: 'ellipse', cx: 0.0, cy: 0.12, rx: 0.36, ry: 0.32, rot: 0 }            // 腮帮（在头内，不改宽度）
    ];
  },
  /* 把部件变换到幕布：x' = M·x + (1−M)L ⇒ 先缩放 s=M·w，再平移到影心 */
  partPath2D(p, s, cx, cy) {
    const P = new Path2D();
    if (p.t === 'circle') P.arc(cx + p.cx * s, cy + p.cy * s, p.r * s, 0, Math.PI * 2);
    else if (p.t === 'ellipse') P.ellipse(cx + p.cx * s, cy + p.cy * s, p.rx * s, p.ry * s, p.rot * Math.PI / 180, 0, Math.PI * 2);
    else if (p.t === 'rect') P.rect(cx + p.x * s, cy + p.y * s, p.w * s, p.h * s);
    return P;
  },
  partSVG(p, s, cx, cy, attrs) {
    if (p.t === 'circle') return K.svg('circle', Object.assign({ cx: cx + p.cx * s, cy: cy + p.cy * s, r: p.r * s }, attrs));
    if (p.t === 'ellipse') return K.svg('ellipse', Object.assign({ cx: cx + p.cx * s, cy: cy + p.cy * s, rx: p.rx * s, ry: p.ry * s, transform: `rotate(${p.rot} ${cx + p.cx * s} ${cy + p.cy * s})` }, attrs));
    return K.svg('rect', Object.assign({ x: cx + p.x * s, y: cy + p.y * s, width: p.w * s, height: p.h * s, rx: p.w * s * .4 }, attrs));
  },
  /* 一只正面小兔纸偶（用于菜单、封面和道具标签），宽度 s */
  bunnyIcon(s, fill, x = 0, y = 0) {
    const g = K.svg('g', { transform: `translate(${x} ${y})` });
    ART.bunnyParts().forEach(p => g.appendChild(ART.partSVG(p, s, 0, 0, { fill })));
    g.appendChild(K.svg('circle', { cx: -0.16 * s, cy: -0.02 * s, r: 0.05 * s, fill: '#3b1f2b' }));
    g.appendChild(K.svg('circle', { cx: 0.16 * s, cy: -0.02 * s, r: 0.05 * s, fill: '#3b1f2b' }));
    g.appendChild(K.svg('ellipse', { cx: 0, cy: 0.13 * s, rx: 0.06 * s, ry: 0.045 * s, fill: '#ff5f7e' }));
    g.appendChild(K.svg('ellipse', { cx: -0.3 * s, cy: 0.14 * s, rx: 0.08 * s, ry: 0.05 * s, fill: 'rgba(255,120,140,.45)' }));
    g.appendChild(K.svg('ellipse', { cx: 0.3 * s, cy: 0.14 * s, rx: 0.08 * s, ry: 0.05 * s, fill: 'rgba(255,120,140,.45)' }));
    return g;
  },
  /* 俯视的灯（聚光灯外形），r 为模型单位尺寸 */
  lampTop(on, covered, label) {
    const g = K.svg('g', { class: 'lamp-art' });
    if (on && !covered) g.appendChild(K.svg('circle', { r: 1.25, fill: 'url(#lampGlow)' }));
    g.appendChild(K.svg('rect', { x: -0.72, y: -0.25, width: 1.44, height: 1.05, rx: 0.32, fill: '#3a3f5c', stroke: '#1c2033', 'stroke-width': .06 }));
    g.appendChild(K.svg('rect', { x: -0.55, y: -0.42, width: 1.1, height: 0.3, rx: 0.1, fill: on ? '#fff3c9' : '#6e7391', stroke: on ? '#ffd27a' : '#4a4f6b', 'stroke-width': .06 }));
    g.appendChild(K.svg('rect', { x: -0.12, y: 0.78, width: 0.24, height: 0.5, rx: .08, fill: '#2a2e45' }));
    if (covered) {
      g.appendChild(K.svg('rect', { x: -0.85, y: -0.95, width: 1.7, height: 0.42, rx: 0.12, fill: '#5b6b8c', stroke: '#dfe7ff', 'stroke-width': .07 }));
      g.appendChild(K.svg('text', { x: 0, y: -0.64, 'font-size': .3, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 800 }, '遮片'));
    }
    if (label) g.appendChild(K.svg('text', { x: 0, y: 1.85, 'font-size': .68, 'text-anchor': 'middle', fill: on ? '#ffe6a8' : '#9aa3c4', 'font-weight': 800 }, label));
    return g;
  },
  /* 俯视的道具：一块立着的薄卡片 */
  propTop(w, big, label) {
    const g = K.svg('g', { class: 'prop-art' });
    g.appendChild(K.svg('rect', { x: -w / 2, y: -0.16, width: w, height: 0.32, rx: 0.12, fill: big ? ART.colors.propBig : ART.colors.prop, stroke: ART.colors.propEdge, 'stroke-width': .06 }));
    g.appendChild(K.svg('rect', { x: -0.18, y: 0.12, width: 0.36, height: 0.26, rx: 0.08, fill: '#8a5a3c' }));
    const icon = ART.bunnyIcon(1.2, big ? '#ffd1dc' : '#ffe3c7', 0, -1.15);
    g.appendChild(icon);
    if (label) g.appendChild(K.svg('text', { x: w / 2 + 0.35, y: 0.18, 'font-size': .46, fill: '#ffe0d2', 'font-weight': 800 }, label));
    return g;
  }
};
