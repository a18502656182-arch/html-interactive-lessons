/* ==========================================================
   A 款视图层：幕布（观察面）+ 光路俯视图（侧面光路）
   所有数值来自 Shadow 模型；本文件只负责画和交互。
   两个视图使用同一坐标：观察者站在灯这一侧看幕布，向右为正。
   ========================================================== */
"use strict";
const VIEW = (function () {
  const SX = 14.5, SY = 6.5;           // 幕布可见范围：横 ±14.5，竖 ±6.5
  const PX0 = -14.8, PW = 29.6, PY0 = -13.7, PH = 16.3;  // 光路图 viewBox

  /* ---------------- 幕布绘制 ----------------
     mode: 'live' 真实明暗；'record' 只画轮廓（设备记录） */
  function drawScreen(cv, scene, opt) {
    opt = opt || {};
    const dpr = opt.dpr || Math.min(window.devicePixelRatio || 1, 2.5);
    const W = opt.w || cv.clientWidth || 300, H = opt.h || Math.round(W * (2 * SY) / (2 * SX));
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    const s = cv.width / (2 * SX);                 // 每格像素
    const X = x => (x + SX) * s, Y = y => (y + SY) * s;
    const C = ART.colors;
    const res = Shadow.compute(scene);
    const small = W < 160;

    if (opt.mode === 'record') {
      g.fillStyle = C.recordBg; g.fillRect(0, 0, cv.width, cv.height);
      g.strokeStyle = 'rgba(159,180,216,.12)'; g.lineWidth = 1;
      for (let x = -14; x <= 14; x++) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), cv.height); g.stroke(); }
      for (let y = -6; y <= 6; y++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(cv.width, Y(y)); g.stroke(); }
      // 只画轮廓，不透露明暗
      g.save(); g.setLineDash([s * .35, s * .22]); g.lineWidth = Math.max(1.5, s * .12); g.strokeStyle = C.record;
      res.shadows.forEach(sh => {
        const prop = scene.props.find(p => p.id === sh.propId);
        ART.bunnyParts().forEach(p => { if (p.t !== 'ellipse' || p.cx !== 0) g.stroke(ART.partPath2D(p, sh.scale * s, X(sh.center), Y(0))); });
      });
      g.restore();
    } else {
      // 布面底色（无照明时是暗的）
      g.fillStyle = C.cloth; g.fillRect(0, 0, cv.width, cv.height);
      const act = Shadow.activeLamps(scene);
      const lay = drawScreen._lay || (drawScreen._lay = document.createElement('canvas'));
      lay.width = cv.width; lay.height = cv.height; const lg = lay.getContext('2d');
      act.forEach(l => {
        lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lay.width, lay.height);
        const gr = lg.createRadialGradient(X(l.x), Y(0), s * 2, X(l.x), Y(0), s * 26);
        gr.addColorStop(0, C.clothLit); gr.addColorStop(1, 'rgba(255,214,150,.78)');
        lg.fillStyle = gr; lg.fillRect(0, 0, lay.width, lay.height);
        lg.globalCompositeOperation = 'destination-out'; lg.fillStyle = '#000';
        res.shadows.filter(sh => sh.lampId === l.id).forEach(sh => {
          ART.bunnyParts().forEach(p => lg.fill(ART.partPath2D(p, sh.scale * s, X(sh.center), Y(0))));
        });
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = act.length > 1 ? 0.56 : 0.72;
        g.drawImage(lay, 0, 0);
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      });
      // 布纹与暗角
      g.fillStyle = C.clothGrain; for (let x = 0; x < cv.width; x += Math.max(3, s * .25)) g.fillRect(x, 0, 1, cv.height);
      const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .3, cv.width / 2, cv.height / 2, cv.width * .62);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,24,.42)');
      g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
      if (act.length === 0) {
        g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `700 ${Math.max(12, s * .9)}px ${getComputedStyle(document.body).fontFamily}`;
        g.textAlign = 'center'; g.fillText('灯都没亮，幕布上什么也照不出来', cv.width / 2, cv.height / 2);
      }
    }

    // 目标虚线（挑战用）
    if (opt.target) {
      g.save(); g.setLineDash([s * .4, s * .25]); g.lineWidth = Math.max(2, s * .14); g.strokeStyle = 'rgba(62,199,180,.95)';
      opt.target.forEach(t => { g.strokeRect(X(t.center - t.width / 2), Y(-4.1), t.width * s, 9.0 * s); });
      g.restore();
      g.fillStyle = 'rgba(62,199,180,.95)'; g.font = `800 ${Math.max(11, s * .62)}px ${fontFam()}`; g.textAlign = 'center';
      opt.target.forEach(t => g.fillText('目标', X(t.center), Y(4.5)));
    }
    // “刚才”定格的轮廓
    if (opt.frozen) {
      const fr = Shadow.compute(opt.frozen);
      g.save(); g.setLineDash([s * .3, s * .2]); g.lineWidth = Math.max(1.5, s * .1); g.strokeStyle = C.ghost;
      fr.outlines.forEach(o => { g.strokeRect(X(o.left), Y(-3.9), o.width * s, 8.6 * s); });
      g.restore();
      g.fillStyle = C.ghost; g.font = `800 ${Math.max(11, s * .6)}px ${fontFam()}`; g.textAlign = 'left';
      fr.outlines.forEach(o => g.fillText('刚才', X(o.left) + 3, Y(-3.2)));
    }
    // 标尺
    if (!small) {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Y(5.3), cv.width, cv.height - Y(5.3));
      g.strokeStyle = C.ruler; g.fillStyle = C.ruler; g.lineWidth = Math.max(1, s * .05);
      g.font = `700 ${Math.max(9, s * .5)}px ${fontFam('num')}`; g.textAlign = 'center';
      for (let x = -14; x <= 14; x++) {
        const big = x % 2 === 0; g.beginPath(); g.moveTo(X(x), Y(5.3)); g.lineTo(X(x), Y(5.3) + s * (big ? .45 : .25)); g.stroke();
        if (big && (s > 14 || x % 4 === 0)) g.fillText(x === 0 ? '0' : (x < 0 ? '−' + (-x) : String(x)), X(x), Y(6.35));
      }
    }
    // 测量：每个轮廓的宽度和中心
    if (opt.measure !== false && !small) {
      res.outlines.forEach(o => {
        const y = Y(-4.75), x1 = X(o.left), x2 = X(o.right);
        g.strokeStyle = C.measure; g.fillStyle = C.measure; g.lineWidth = Math.max(2, s * .1);
        g.beginPath(); g.moveTo(x1, y - s * .3); g.lineTo(x1, y + s * .3); g.moveTo(x2, y - s * .3); g.lineTo(x2, y + s * .3); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
        const label = K.fmt(o.width) + ' 格';
        g.font = `800 ${Math.max(12, s * .72)}px ${fontFam('num')}`; g.textAlign = 'center';
        const tw = g.measureText(label).width + s * .6;
        g.fillStyle = 'rgba(20,14,40,.85)'; roundRect(g, (x1 + x2) / 2 - tw / 2, y - s * .5, tw, s * 1.0, s * .3); g.fill();
        g.fillStyle = C.measure; g.fillText(label, (x1 + x2) / 2, y + s * .27);
        // 影心
        const cx = X(o.center); g.fillStyle = C.center;
        g.beginPath(); g.moveTo(cx, Y(5.3)); g.lineTo(cx - s * .38, Y(5.3) - s * .55); g.lineTo(cx + s * .38, Y(5.3) - s * .55); g.closePath(); g.fill();
      });
    }
    // 看原因时：标出每道影子是哪盏灯造成的
    if (opt.explain && opt.mode !== 'record' && !small) {
      const lampsAct = Shadow.activeLamps(scene);
      if (lampsAct.length > 1) {
        g.font = `800 ${Math.max(11, s * .55)}px ${fontFam()}`; g.textAlign = 'center';
        res.shadows.forEach(sh => {
          const n = (opt.names && opt.names[sh.lampId]) || '灯';
          const t = n + '的影'; const tw = g.measureText(t).width + s * .5;
          g.fillStyle = 'rgba(255,255,255,.88)'; roundRect(g, X(sh.center) - tw / 2, Y(3.6), tw, s * .9, s * .3); g.fill();
          g.fillStyle = '#3a2a55'; g.fillText(t, X(sh.center), Y(3.6) + s * .65);
        });
      }
    }
    return res;
  }
  function fontFam(kind) { return kind === 'num' ? '"DIN Alternate","Bahnschrift","Arial Rounded MT Bold",sans-serif' : '"PingFang SC","Microsoft YaHei",sans-serif'; }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------------- 光路俯视图 ---------------- */
  function buildPath(svg) {
    K.clear(svg);
    svg.setAttribute('viewBox', `${PX0} ${PY0} ${PW} ${PH}`);
    const defs = K.svg('defs');
    defs.innerHTML = `
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
      <linearGradient id="clothBar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5b4a7d"/><stop offset="1" stop-color="#3a2f55"/></linearGradient>
      <pattern id="gridP" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="${ART.colors.grid}" stroke-width=".04"/></pattern>`;
    svg.appendChild(defs);
    const bg = K.svg('g', { class: 'bg' });
    bg.appendChild(K.svg('rect', { x: -14.5, y: -12, width: 29, height: 12.6, fill: 'url(#gridP)' }));
    for (let x = -14; x <= 14; x += 2) bg.appendChild(K.svg('line', { x1: x, y1: -12, x2: x, y2: 0.6, stroke: ART.colors.grid5, 'stroke-width': .04 }));
    // 深度刻度（离灯几格）
    for (let d = 1; d <= 11; d++) {
      bg.appendChild(K.svg('line', { x1: -14.5, y1: -d, x2: -14.05, y2: -d, stroke: ART.colors.rulerDim, 'stroke-width': .06 }));
      if (d % 3 === 0) bg.appendChild(K.svg('text', { x: -13.9, y: -d + .25, 'font-size': .7, fill: ART.colors.rulerDim, 'font-weight': 700 }, d + ''));
    }
    bg.appendChild(K.svg('text', { x: -13.9, y: -12.55, 'font-size': .5, fill: ART.colors.rulerDim, 'font-weight': 700 }, '离灯（格）'));
    svg.appendChild(bg);
    ['cones', 'wedges', 'rays', 'screenbar', 'rails', 'ghosts', 'objs', 'labels'].forEach(n => svg.appendChild(K.svg('g', { class: n })));
  }

  function renderPath(svg, scene, opt) {
    opt = opt || {};
    const G = n => svg.querySelector('g.' + n);
    ['cones', 'wedges', 'rays', 'screenbar', 'rails', 'ghosts', 'labels'].forEach(n => K.clear(G(n)));
    const res = Shadow.compute(scene);
    const act = Shadow.activeLamps(scene);
    const C = ART.colors;
    // 照亮的扇形
    act.forEach(l => {
      G('cones').appendChild(K.svg('polygon', { points: `${l.x},0 -14.5,-12 14.5,-12`, fill: `rgba(${C.coneC},${act.length > 1 ? .1 : .14})` }));
    });
    // 每件道具挡出的影子区（楔形）
    res.shadows.forEach(sh => {
      const p = scene.props.find(q => q.id === sh.propId);
      G('wedges').appendChild(K.svg('polygon', { points: `${p.x - p.w / 2},${-p.d} ${p.x + p.w / 2},${-p.d} ${sh.right},-12 ${sh.left},-12`, fill: C.wedge }));
    });
    // 解释层：光线
    if (opt.explain) {
      res.shadows.forEach(sh => {
        const l = scene.lamps.find(q => q.id === sh.lampId), p = scene.props.find(q => q.id === sh.propId);
        [[p.x - p.w / 2, sh.left], [p.x + p.w / 2, sh.right]].forEach(([ex, sx]) => {
          G('rays').appendChild(K.svg('line', { x1: l.x, y1: 0, x2: ex, y2: -p.d, stroke: C.ray, 'stroke-width': .09, 'stroke-linecap': 'round' }));
          G('rays').appendChild(K.svg('line', { x1: ex, y1: -p.d, x2: sx, y2: -12, stroke: C.ray, 'stroke-width': .07, 'stroke-dasharray': '.35 .25', opacity: .85 }));
          G('rays').appendChild(K.svg('circle', { cx: ex, cy: -p.d, r: .14, fill: C.ray }));
        });
      });
    }
    // 幕布条（同步显示影子）
    const sb = G('screenbar');
    sb.appendChild(K.svg('rect', { x: -14.5, y: -12.55, width: 29, height: .55, rx: .12, fill: 'url(#clothBar)' }));
    res.profile.forEach(seg => {
      if (seg.b < -14.5 || seg.a > 14.5) return;
      const a = Math.max(seg.a, -14.5), b = Math.min(seg.b, 14.5);
      const lit = act.length === 0 ? 0 : seg.light / Math.max(1, act.length);
      const col = act.length === 0 ? '#2b2540' : (seg.light === 0 ? '#211a33' : `rgba(255,${200 + 30 * lit | 0},${130 + 60 * lit | 0},${.35 + .5 * lit})`);
      sb.appendChild(K.svg('rect', { x: a, y: -12.55, width: b - a, height: .55, fill: col }));
    });
    sb.appendChild(K.svg('text', { x: 14.3, y: -12.85, 'font-size': .7, fill: '#e8dcff', 'text-anchor': 'end', 'font-weight': 800 }, '幕布'));
    // 轨道
    const lr = opt.lampRail || [-3, 3];
    G('rails').appendChild(K.svg('line', { x1: lr[0] - .6, y1: 0, x2: lr[1] + .6, y2: 0, stroke: C.rail, 'stroke-width': .12, 'stroke-linecap': 'round' }));
    for (let x = lr[0]; x <= lr[1] + 1e-9; x += 1) G('rails').appendChild(K.svg('line', { x1: x, y1: -.22, x2: x, y2: .22, stroke: C.rail, 'stroke-width': .07 }));
    scene.props.forEach(p => {
      const r = (opt.propRail && opt.propRail[p.id]) || null;
      if (r) G('rails').appendChild(K.svg('line', { x1: p.x, y1: -r[0] + .2, x2: p.x, y2: -r[1] - .2, stroke: C.rail, 'stroke-width': .08, 'stroke-dasharray': '.2 .2' }));
    });
    // “刚才”的位置
    if (opt.frozen) {
      opt.frozen.props.forEach(p => G('ghosts').appendChild(K.svg('rect', { x: p.x - p.w / 2, y: -p.d - .16, width: p.w, height: .32, rx: .12, fill: 'none', stroke: C.ghost, 'stroke-width': .07, 'stroke-dasharray': '.2 .15' })));
      opt.frozen.lamps.forEach(l => G('ghosts').appendChild(K.svg('circle', { cx: l.x, cy: 0, r: .55, fill: 'none', stroke: C.ghost, 'stroke-width': .07, 'stroke-dasharray': '.2 .15' })));
    }
    // 物体
    const objs = G('objs');
    const keep = new Set();
    scene.lamps.forEach(l => {
      const id = 'lamp-' + l.id; keep.add(id);
      let n = objs.querySelector(`[data-obj="${id}"]`);
      const editable = !!(opt.edit && opt.edit[l.id]);
      if (!n) { n = K.svg('g', { 'data-obj': id, 'data-id': l.id, class: 'obj' + (editable ? ' drag' : '') }); objs.appendChild(n); }
      n.setAttribute('class', 'obj' + (editable ? ' drag' : '') + (opt.selected === l.id ? ' sel' : ''));
      K.clear(n);
      if (editable) n.appendChild(K.svg('circle', { r: 1.9, fill: 'transparent', class: 'hit' }));
      n.appendChild(ART.lampTop(l.on, l.covered, (opt.names && opt.names[l.id]) || ''));
      if (opt.selected === l.id) n.appendChild(K.svg('circle', { r: 1.3, fill: 'none', stroke: '#7ff0de', 'stroke-width': .1, 'stroke-dasharray': '.3 .2', class: 'selring' }));
      n.setAttribute('transform', `translate(${l.x} 0)`);
      a11y(n, l.id, editable, `${(opt.names && opt.names[l.id]) || '灯'}，横向位置 ${K.fmt(l.x)} 格${l.on ? '' : '，没开'}${l.covered ? '，出光口被遮住' : ''}${editable ? '。用左右方向键移动' : ''}`);
    });
    scene.props.forEach(p => {
      const id = 'prop-' + p.id; keep.add(id);
      let n = objs.querySelector(`[data-obj="${id}"]`);
      const editable = !!(opt.edit && opt.edit[p.id]);
      if (!n) { n = K.svg('g', { 'data-obj': id, 'data-id': p.id, class: 'obj' }); objs.appendChild(n); }
      n.setAttribute('class', 'obj' + (editable ? ' drag' : '') + (opt.selected === p.id ? ' sel' : ''));
      K.clear(n);
      if (editable) n.appendChild(K.svg('rect', { x: -Math.max(p.w / 2, 1.4) - .4, y: -2.3, width: Math.max(p.w, 2.8) + .8, height: 3.6, fill: 'transparent', class: 'hit' }));
      n.appendChild(ART.propTop(p.w, p.w > 2.5, ''));
      if (opt.selected === p.id) n.appendChild(K.svg('rect', { x: -p.w / 2 - .35, y: -.5, width: p.w + .7, height: 1, rx: .3, fill: 'none', stroke: '#7ff0de', 'stroke-width': .1, 'stroke-dasharray': '.3 .2', class: 'selring' }));
      n.setAttribute('transform', `translate(${p.x} ${-p.d})`);
      const e = opt.edit && opt.edit[p.id] || {};
      a11y(n, p.id, editable, `${(opt.names && opt.names[p.id]) || '道具'}，宽 ${K.fmt(p.w)} 格，离灯 ${K.fmt(p.d)} 格${e.d ? '。上下方向键改变离灯远近' : ''}${e.x ? '。左右方向键横向移动' : ''}`);
      // 离灯距离标签
      G('labels').appendChild(K.svg('text', { x: p.x + Math.max(p.w / 2, 1) + .45, y: -p.d + .28, 'font-size': .78, fill: '#ffe3d6', 'font-weight': 800, stroke: '#15122c', 'stroke-width': .18, 'paint-order': 'stroke' }, `离灯 ${K.fmt(p.d)}`));
    });
    [...objs.children].forEach(n => { if (!keep.has(n.getAttribute('data-obj'))) n.remove(); });
    return res;
  }
  function a11y(n, id, editable, label) {
    n.setAttribute('aria-label', label);
    if (editable) { n.setAttribute('tabindex', '0'); n.setAttribute('role', 'button'); n.setAttribute('focusable', 'true'); }
    else { n.removeAttribute('tabindex'); n.setAttribute('role', 'img'); }
  }

  /* ---------------- 舞台组件 ----------------
     cfg.scene  场景（会被拷贝）
     cfg.edit   {id:{x:[min,max]} | {d:[min,max]}}
     cfg.names  显示名
     cfg.view   'both' | 'screen' | 'path'
     cfg.onChange(scene, final, info) */
  function Stage(cfg) {
    const S = { scene: K.clone(cfg.scene), edit: cfg.edit || {}, names: cfg.names || {}, view: cfg.view || 'both', explain: !!cfg.explain, frozen: null, target: cfg.target || null, selected: cfg.selected || null, showFrozen: true, mode: cfg.mode || 'live' };
    const root = K.el('div', { class: 'stagebox', 'data-view': S.view });
    const scr = K.el('div', { class: 'pane screen-pane' });
    const cv = K.el('canvas', { class: 'screen-cv', role: 'img', 'aria-label': '幕布' });
    scr.appendChild(cv); scr.appendChild(K.el('div', { class: 'pane-tag', text: cfg.screenTag || '幕布（从灯这边看）' }));
    const pth = K.el('div', { class: 'pane path-pane' });
    const svg = K.svg('svg', { class: 'path-svg', role: 'group', 'aria-label': '光路图：从上往下看灯、道具和幕布' });
    pth.appendChild(svg); pth.appendChild(K.el('div', { class: 'pane-tag', text: '光路图（从上往下看）' }));
    root.append(scr, pth);
    buildPath(svg);
    let lastRes = null;

    function opts() { return { edit: S.edit, names: S.names, explain: S.explain, selected: S.selected, frozen: S.showFrozen ? S.frozen : null, lampRail: cfg.lampRail, propRail: cfg.propRail }; }
    function draw() {
      const shownScene = S.peek && S.frozen ? S.frozen : S.scene;
      lastRes = drawScreen(cv, shownScene, { mode: S.mode, explain: S.explain, names: S.names, target: S.target, frozen: (!S.peek && S.showFrozen) ? S.frozen : null, w: cv.clientWidth });
      renderPath(svg, shownScene, opts());
      root.classList.toggle('peek', !!S.peek);
    }
    function fit() {
      const host = root.parentElement; if (!host) return;
      const cs = getComputedStyle(host);
      let aw = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let ah = host.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      [...host.children].forEach(ch => { if (ch !== root && getComputedStyle(ch).position !== 'absolute') ah -= ch.offsetHeight + (parseFloat(cs.rowGap) || 0); });
      if (!aw || ah <= 0) return;
      const rS = (2 * SY) / (2 * SX), rP = PH / PW, gap = 8;
      const ratio = S.view === 'both' ? rS + rP : S.view === 'screen' ? rS : rP;
      const w = Math.max(120, Math.min(aw, (ah - (S.view === "both" ? gap : 0)) / ratio));
      root.style.width = w + 'px';
      scr.style.height = Math.round(w * rS) + 'px'; pth.style.height = Math.round(w * rP) + 'px';
      scr.style.display = S.view === 'path' ? 'none' : ''; pth.style.display = S.view === 'screen' ? 'none' : '';
      cv.style.width = w + 'px'; cv.style.height = Math.round(w * rS) + 'px';
      draw();
    }
    const ro = new ResizeObserver(() => fit());
    setTimeout(() => { if (root.parentElement) ro.observe(root.parentElement); fit(); }, 0);

    /* ---- 交互：拖动 ---- */
    let drag = null;
    function toModel(ev) {
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
      const p = pt.matrixTransform(m.inverse()); return { x: p.x, y: p.y };
    }
    function findObj(id) { return S.scene.lamps.find(l => l.id === id) || S.scene.props.find(p => p.id === id); }
    function isLamp(id) { return !!S.scene.lamps.find(l => l.id === id); }
    svg.addEventListener('pointerdown', ev => {
      const n = ev.target.closest('.obj.drag'); if (!n) return;
      const id = n.getAttribute('data-id'); const o = findObj(id); const m = toModel(ev);
      drag = { id, pid: ev.pointerId, ox: o.x - m.x, oy: (isLamp(id) ? 0 : -o.d) - m.y, before: K.clone(S.scene), moved: false };
      svg.setPointerCapture(ev.pointerId); ev.preventDefault();
      select(id);
    });
    svg.addEventListener('pointermove', ev => {
      if (!drag || ev.pointerId !== drag.pid) return;
      const m = toModel(ev); const o = findObj(drag.id); const e = S.edit[drag.id] || {};
      if (e.x) { const nx = K.clamp(m.x + drag.ox, e.x[0], e.x[1]); if (Math.abs(nx - o.x) > 1e-6) { o.x = nx; drag.moved = true; } }
      if (e.d && !isLamp(drag.id)) { const nd = K.clamp(-(m.y + drag.oy), e.d[0], e.d[1]); if (Math.abs(nd - o.d) > 1e-6) { o.d = nd; drag.moved = true; } }
      if (drag.moved) { draw(); cfg.onChange && cfg.onChange(S.scene, false, { id: drag.id }); }
    });
    const end = ev => {
      if (!drag || ev.pointerId !== drag.pid) return;
      const o = findObj(drag.id); const e = S.edit[drag.id] || {};
      if (e.x) o.x = K.clamp(K.snap(o.x, e.step || .5), e.x[0], e.x[1]);
      if (e.d && !isLamp(drag.id)) o.d = K.clamp(K.snap(o.d, e.step || .5), e.d[0], e.d[1]);
      const before = drag.before; const moved = drag.moved; drag = null;
      draw();
      if (moved) { K.Sound.play('snap'); cfg.onChange && cfg.onChange(S.scene, true, { id: o.id, before }); }
    };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('click', ev => { const n = ev.target.closest('.obj.drag'); if (n) select(n.getAttribute('data-id')); });
    /* ---- 交互：键盘 ---- */
    svg.addEventListener('keydown', ev => {
      const n = ev.target.closest && ev.target.closest('.obj.drag'); if (!n) return;
      const id = n.getAttribute('data-id'); const map = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['d', 1], ArrowDown: ['d', -1] };
      if (map[ev.key]) { ev.preventDefault(); select(id); nudge(id, map[ev.key][0], map[ev.key][1]); setTimeout(() => { const nn = svg.querySelector(`[data-id="${id}"]`); if (nn) nn.focus(); }, 0); }
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(id); }
    });

    function select(id) { if (S.selected === id) return; S.selected = id; draw(); cfg.onSelect && cfg.onSelect(id); }
    /* 点按/键盘微调：一次 0.5 格 */
    function nudge(id, axis, dir) {
      const o = findObj(id); const e = S.edit[id] || {}; if (!o || !e[axis]) { K.Sound.play('err'); return false; }
      const before = K.clone(S.scene); const st = e.step || .5;
      if (axis === 'x') { const nx = K.clamp(K.snap(o.x + dir * st, st), e.x[0], e.x[1]); if (nx === o.x) { K.Sound.play('err'); return false; } o.x = nx; }
      else { const nd = K.clamp(K.snap(o.d + dir * st, st), e.d[0], e.d[1]); if (nd === o.d) { K.Sound.play('err'); return false; } o.d = nd; }
      K.Sound.play('tick'); draw(); cfg.onChange && cfg.onChange(S.scene, true, { id, before }); return true;
    }
    return {
      el: root, svg, canvas: cv,
      get scene() { return S.scene; },
      setScene(sc, silent) { S.scene = K.clone(sc); draw(); if (!silent && cfg.onChange) cfg.onChange(S.scene, true, {}); },
      setExplain(b) { S.explain = b; draw(); },
      setFrozen(sc) { S.frozen = sc ? K.clone(sc) : null; draw(); },
      setPeek(b) { S.peek = b; draw(); },
      setView(v) { S.view = v; root.setAttribute('data-view', v); fit(); },
      setTarget(t) { S.target = t; draw(); },
      setEdit(e) { S.edit = e; draw(); },
      setMode(m) { S.mode = m; draw(); },
      get selected() { return S.selected; }, select, nudge, draw, fit,
      result() { return Shadow.compute(S.scene); },
      destroy() { ro.disconnect(); }
    };
  }

  /* 缩略图（证据卡、进度页） */
  function thumb(scene, opt) {
    const cv = K.el('canvas', { 'aria-hidden': 'true' });
    drawScreen(cv, scene, Object.assign({ w: opt && opt.w || 172, h: opt && opt.h || 77, dpr: 2, measure: false }, opt || {}));
    return cv;
  }
  return { drawScreen, Stage, thumb, SX, SY };
})();
