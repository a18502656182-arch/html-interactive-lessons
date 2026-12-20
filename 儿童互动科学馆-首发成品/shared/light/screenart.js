/* ==========================================================
   幕布画面（美术层，可替换）：把 Shadow 模型的结果画成幕布贴图。
   3D 场景里的幕布、证据缩略图、进度页都用这一个函数，保证读数一致。
   剪影坐标：宽度归一为 1，道具中心高度处（y=0）正好最宽；画布 y 向下。
   ========================================================== */
"use strict";
const SCREENART = (function () {
  const SX = 14.5, SY = 6.5;
  const C = {
    cloth: '#1c1c23', lit: '#fff7ea', litEdge: 'rgba(255,214,168,.78)', grain: 'rgba(255,255,255,.035)',
    ruler: '#e9dfcc', measure: '#ffc46e', center: '#5fd4c4', ghost: '#9fc8ff', target: 'rgba(95,212,196,.95)', dark: '#ff8a5c'
  };
  const PARTS = [
    { t: 'circle', cx: 0, cy: 0, r: 0.5 },
    { t: 'ellipse', cx: -0.2, cy: -0.53, rx: 0.1, ry: 0.24, rot: -14 },
    { t: 'ellipse', cx: 0.2, cy: -0.53, rx: 0.1, ry: 0.24, rot: 14 },
    { t: 'rect', x: -0.035, y: 0.42, w: 0.07, h: 0.43 }
  ];
  function path(p, s, cx, cy) {
    const P = new Path2D();
    if (p.t === 'circle') P.arc(cx + p.cx * s, cy + p.cy * s, p.r * s, 0, Math.PI * 2);
    else if (p.t === 'ellipse') P.ellipse(cx + p.cx * s, cy + p.cy * s, p.rx * s, p.ry * s, p.rot * Math.PI / 180, 0, Math.PI * 2);
    else P.rect(cx + p.x * s, cy + p.y * s, p.w * s, p.h * s);
    return P;
  }
  /* 点是否在剪影内（归一坐标，y 向下）——用于生成 3D 影子柱的外轮廓 */
  function inside(x, y) {
    return PARTS.some(p => {
      if (p.t === 'circle') return (x - p.cx) ** 2 + (y - p.cy) ** 2 <= p.r * p.r;
      if (p.t === 'rect') return x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h;
      const a = -p.rot * Math.PI / 180, dx = x - p.cx, dy = y - p.cy;
      const u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
      return (u / p.rx) ** 2 + (v / p.ry) ** 2 <= 1;
    });
  }
  /* 以中心为原点的径向外轮廓（剪影对中心是星形的近似），返回 [x,y]（y 向上） */
  let _outline = null;
  function outline(n = 72) {
    if (_outline) return _outline;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, dx = Math.cos(a), dy = -Math.sin(a);
      let r = 0; for (let t = 0; t <= 1.2; t += 0.004) if (inside(dx * t, dy * t)) r = t;
      pts.push([dx * r, -dy * r]);
    }
    return (_outline = pts);
  }
  const font = (w, px, num) => `${w} ${px}px ${num ? '"DIN Alternate","Bahnschrift","Arial Rounded MT Bold",' : ''}"PingFang SC","Microsoft YaHei",sans-serif`;
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* opt: w,h（CSS 像素或纹理像素）, dpr, measure, explain, names, target:[{width,center,cy?}], frozen:scene, mode:'live'|'record', vmark */
  function draw(cv, sc, opt) {
    opt = opt || {};
    const dpr = opt.dpr || 1, W = Math.round((opt.w || 1024) * dpr), H = Math.round((opt.h || (opt.w || 1024) * SY / SX) * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
    const s = W / (2 * SX), X = x => (x + SX) * s, Y = y => (y + SY) * s;   // y 向下
    const res = Shadow.compute(sc), act = Shadow.activeLamps(sc), small = W < 260;
    if (opt.mode === 'record') {
      g.fillStyle = '#1d2a44'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(159,180,216,.12)'; g.lineWidth = 1;
      for (let x = -14; x <= 14; x++) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); }
      // 记录仪只记下“合起来的轮廓”：多道影子重叠时看不出是几道叠成的，也看不出明暗
      const mk = n => draw[n] || (draw[n] = document.createElement('canvas'));
      const m = mk('_m'), r = mk('_r'); m.width = r.width = W; m.height = r.height = H;
      const mg = m.getContext('2d'), rg = r.getContext('2d');
      mg.fillStyle = '#fff'; res.shadows.forEach(sh => PARTS.forEach(p => mg.fill(path(p, sh.scale * s, X(sh.center), Y(-sh.cy)))));
      const k = Math.max(1.2, s * .08);
      [[k, 0], [-k, 0], [0, k], [0, -k], [k * .7, k * .7], [-k * .7, k * .7], [k * .7, -k * .7], [-k * .7, -k * .7]].forEach(([dx, dy]) => rg.drawImage(m, dx, dy));
      rg.globalCompositeOperation = 'destination-out'; rg.drawImage(m, 0, 0);
      rg.globalCompositeOperation = 'source-in'; rg.fillStyle = '#a9c0e6'; rg.fillRect(0, 0, W, H);
      mg.globalCompositeOperation = 'source-in'; mg.fillStyle = 'rgba(159,180,216,.13)'; mg.fillRect(0, 0, W, H);
      g.drawImage(m, 0, 0); g.drawImage(r, 0, 0);
    } else {
      g.fillStyle = C.cloth; g.fillRect(0, 0, W, H);
      const lay = draw._lay || (draw._lay = document.createElement('canvas')); lay.width = W; lay.height = H; const lg = lay.getContext('2d');
      act.forEach(l => {
        lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H);
        const gr = lg.createRadialGradient(X(l.x), Y(-(l.y || 0)), s * 2, X(l.x), Y(-(l.y || 0)), s * 26);
        gr.addColorStop(0, C.lit); gr.addColorStop(1, C.litEdge); lg.fillStyle = gr; lg.fillRect(0, 0, W, H);
        lg.globalCompositeOperation = 'destination-out'; lg.fillStyle = '#000';
        res.shadows.filter(sh => sh.lampId === l.id).forEach(sh => PARTS.forEach(p => lg.fill(path(p, sh.scale * s, X(sh.center), Y(-sh.cy)))));
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = act.length > 1 ? 0.56 : 0.74; g.drawImage(lay, 0, 0);
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      });
      if (!draw._weave) { const wc = document.createElement('canvas'); wc.width = wc.height = 6; const q = wc.getContext('2d'); q.fillStyle = 'rgba(0,0,0,.07)'; q.fillRect(0, 0, 6, 1); q.fillRect(0, 3, 6, 1); q.fillStyle = 'rgba(0,0,0,.05)'; q.fillRect(0, 0, 1, 6); q.fillRect(3, 0, 1, 6); draw._weave = wc; }
      if (W > 600) { g.fillStyle = g.createPattern(draw._weave, 'repeat'); g.fillRect(0, 0, W, H); }
      const vg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,6,10,.42)');
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      if (!act.length) { g.fillStyle = 'rgba(255,255,255,.8)'; g.font = font(800, Math.max(12, s * .9)); g.textAlign = 'center'; g.fillText('灯都没亮，幕布上什么也照不出来', W / 2, H / 2); }
    }
    if (opt.target) {
      g.save(); g.setLineDash([s * .35, s * .22]); g.lineWidth = Math.max(1.5, s * .08); g.strokeStyle = C.target;
      opt.target.forEach(t => { const cy = t.cy || 0; g.strokeRect(X(t.center - t.width / 2), Y(-cy - 4.3), t.width * s, 8.6 * s); });
      g.restore(); g.fillStyle = C.target; g.font = font(800, Math.max(11, s * .62)); g.textAlign = 'center';
      g.textAlign = 'left'; opt.target.forEach(t => g.fillText('目标', X(t.center - t.width / 2) + s * .2, Y(-(t.cy || 0) - 4.3) + s * .8));
    }
    if (opt.frozen) {
      const fr = Shadow.compute(opt.frozen);
      g.save(); g.setLineDash([s * .3, s * .2]); g.lineWidth = Math.max(1.5, s * .1); g.strokeStyle = C.ghost;
      fr.shadows.forEach(sh => PARTS.forEach(p => g.stroke(path(p, sh.scale * s, X(sh.center), Y(-sh.cy)))));
      g.restore(); g.fillStyle = C.ghost; g.font = font(800, Math.max(11, s * .6)); g.textAlign = 'center';
      fr.shadows.forEach(sh => g.fillText('刚才', X(sh.center), Y(-sh.cy - sh.scale * .5) - s * .9));
    }
    if (!small) {
      g.fillStyle = 'rgba(12,12,16,.62)'; g.fillRect(0, Y(5.3), W, H - Y(5.3)); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, Y(5.3), W, Math.max(1, s * .03));
      g.strokeStyle = C.ruler; g.fillStyle = C.ruler; g.lineWidth = Math.max(1, s * .035); g.font = font(500, Math.max(9, s * .46), 1); g.textAlign = 'center';
      for (let x = -14; x <= 14; x++) { const big = x % 2 === 0; g.beginPath(); g.moveTo(X(x), Y(5.3)); g.lineTo(X(x), Y(5.3) + s * (big ? .45 : .25)); g.stroke(); if (big && (s > 14 || x % 4 === 0)) g.fillText(x === 0 ? '0' : (x < 0 ? '−' + (-x) : String(x)), X(x), Y(6.35)); }
      if (opt.vmark) { // 右侧竖直刻度（看影子高低）
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(W - s * 1.3, 0, s * 1.3, Y(5.3));
        g.textAlign = 'right'; for (let y = -4; y <= 4; y += 2) { g.fillStyle = C.ruler; g.fillRect(W - s * .5, Y(-y) - 1, s * .5, 2); g.fillText(y > 0 ? '+' + y : y < 0 ? '−' + (-y) : '0', W - s * .6, Y(-y) + s * .2); }
      }
    }
    if (opt.measure !== false && !small && opt.mode !== 'record') {
      res.outlines.forEach(o => {
        const y = Y(-4.75), x1 = X(o.left), x2 = X(o.right);
        g.strokeStyle = C.measure; g.lineWidth = Math.max(1.5, s * .06);
        g.beginPath(); g.moveTo(x1, y - s * .3); g.lineTo(x1, y + s * .3); g.moveTo(x2, y - s * .3); g.lineTo(x2, y + s * .3); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
        const label = K.fmt(o.width) + ' 格'; g.font = font(700, Math.max(12, s * .66), 1); g.textAlign = 'center';
        const tw = g.measureText(label).width + s * .9; g.fillStyle = 'rgba(14,15,22,.86)'; rr(g, (x1 + x2) / 2 - tw / 2, y - s * .5, tw, s, s * .5); g.fill(); g.strokeStyle = 'rgba(255,196,110,.55)'; g.lineWidth = Math.max(1, s * .04); g.stroke();
        g.fillStyle = C.measure; g.fillText(label, (x1 + x2) / 2, y + s * .27);
        const cx = X(o.center); g.fillStyle = C.center; g.beginPath(); g.moveTo(cx, Y(5.3)); g.lineTo(cx - s * .38, Y(5.3) - s * .55); g.lineTo(cx + s * .38, Y(5.3) - s * .55); g.closePath(); g.fill();
      });
      if (opt.vmark) res.shadows.forEach(sh => { g.fillStyle = C.center; const yy = Y(-sh.cy); g.beginPath(); g.moveTo(W - s * 1.3, yy); g.lineTo(W - s * 1.85, yy - s * .38); g.lineTo(W - s * 1.85, yy + s * .38); g.closePath(); g.fill(); });
      if (res.darkWidth !== null && res.darkWidth > 1e-6) {
        res.profile.filter(p => p.blocked === act.length && Math.abs(p.a) < 1e5).forEach(p => {
          const y = Y(3.9); g.strokeStyle = C.dark; g.lineWidth = Math.max(2, s * .1);
          g.beginPath(); g.moveTo(X(p.a), y); g.lineTo(X(p.b), y); g.stroke();
          g.font = font(800, Math.max(11, s * .55), 1); g.textAlign = 'center'; g.fillStyle = C.dark; g.fillText('最黑 ' + K.fmt(p.b - p.a) + ' 格', X((p.a + p.b) / 2), y - s * .3);
        });
      }
    }
    if (opt.explain && act.length > 1 && !small && opt.mode !== 'record') {
      g.font = font(600, Math.max(11, s * .5)); g.textAlign = 'center';
      // 每盏灯的影子标签放在幕布顶端一排，左右推开避免重叠
      const tags = res.shadows.map(sh => { const t = ((opt.names && opt.names[sh.lampId]) || '灯') + '的影'; return { t, x: X(sh.center), w: g.measureText(t).width + s * .9 }; }).sort((a, b) => a.x - b.x);
      for (let k = 0; k < 4; k++) for (let i = 1; i < tags.length; i++) { const a = tags[i - 1], b = tags[i], gap = (a.w + b.w) / 2 + s * .3 - (b.x - a.x); if (gap > 0) { a.x -= gap / 2; b.x += gap / 2; } }
      const ty = Y(-5.75);
      tags.forEach(q => { g.fillStyle = 'rgba(14,15,22,.82)'; rr(g, q.x - q.w / 2, ty - s * .42, q.w, s * .84, s * .42); g.fill(); g.fillStyle = '#e9e3d6'; g.fillText(q.t, q.x, ty + s * .2); });
    }
    return res;
  }
  function thumb(sc, opt) { const cv = K.el('canvas', { 'aria-hidden': 'true' }); draw(cv, sc, Object.assign({ w: 172, h: 77, dpr: 2, measure: false }, opt || {})); return cv; }
  return { draw, thumb, PARTS, outline, inside, SX, SY, C };
})();
