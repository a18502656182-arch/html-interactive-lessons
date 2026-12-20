/* ==========================================================
   B 款视图层：接线板组件
   接线：从一个接线柱拖到另一个；或者先点一个、再点另一个。
   拆线：点一下导线，再点“拆下”。开关：点一下就拨动。
   所有亮灭都来自 Circuit.solve；不合法的改动由 Circuit.check 拦下并退回。
   ========================================================== */
"use strict";
const VIEWB = (function () {
  const MAXW = 3;
  function Board(cfg) {
    const S = { c: K.clone(cfg.circuit), sel: null, selWire: null, explain: !!cfg.explain, trace: null, reveal: !!cfg.reveal };
    const names = cfg.names || {};
    const root = K.el('div', { class: 'boardbox' });
    const svg = K.svg('svg', { class: 'board-svg', viewBox: `0 0 ${ARTB.W} ${ARTB.H}`, role: 'group', 'aria-label': cfg.label || '接线板' });
    svg.innerHTML = `<defs>${ARTB.defs()}</defs>`;
    const L = {}; ['bg', 'wires', 'flow', 'devs', 'box', 'terms', 'over'].forEach(n => { L[n] = K.svg('g', { class: 'L-' + n }); svg.appendChild(L[n]); });
    L.bg.appendChild(ARTB.board());
    root.appendChild(svg);
    if (cfg.tag) root.appendChild(K.el('div', { class: 'pane-tag', text: cfg.tag }));
    let res = Circuit.solve(S.c);
    const dev = id => S.c.devices.find(d => d.id === id);
    const tPos = t => { const [id, tt] = t.split('.'); return ARTB.termPos(dev(id), tt); };
    const tName = t => { const [id, tt] = t.split('.'); const d = dev(id); const n = names[id] || id; return d.type === 'battery' ? n + (tt === '+' ? '正极' : '负极') : d.type === 'post' ? n : n + (tt === 'a' ? '左端' : '右端'); };
    const degree = t => S.c.wires.filter(w => w.a === t || w.b === t).length;

    function draw() {
      res = Circuit.solve(S.c);
      ['wires', 'flow', 'devs', 'box', 'terms', 'over'].forEach(n => K.clear(L[n]));
      const hideWires = !!cfg.box && !S.reveal;
      // 导线
      if (!hideWires) S.c.wires.forEach((w, i) => {
        const d = ARTB.wirePath(tPos(w.a), tPos(w.b), i), col = w.color || ARTB.wireColors[i % ARTB.wireColors.length];
        const g = K.svg('g', { class: 'wire' + (S.selWire === w.id ? ' sel' : ''), 'data-wire': w.id });
        g.appendChild(K.svg('path', { d, fill: 'none', stroke: 'rgba(0,0,0,.45)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
        g.appendChild(K.svg('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
        g.appendChild(K.svg('path', { d, fill: 'none', stroke: 'rgba(255,255,255,.35)', 'stroke-width': .45, 'stroke-linecap': 'round', transform: 'translate(-.2 -.3)' }));
        if (cfg.editWires) g.appendChild(K.svg('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': 5, class: 'hit' }));
        L.wires.appendChild(g);
      });
      if (!hideWires && cfg.box && S.reveal) (S.c.hidden || []).forEach((w, i) => {
        const d = ARTB.wirePath(tPos(w.a), tPos(w.b), i);
        L.wires.appendChild(K.svg('path', { d, fill: 'none', stroke: '#9fb4c8', 'stroke-width': 1.3, 'stroke-dasharray': '1.4 1', 'stroke-linecap': 'round' }));
      });
      // 看原因：通电的整圈一起亮（不画成走到灯就用光）
      if (S.explain && !hideWires && res.source) {
        S.c.wires.forEach((w, i) => { if (res.active.has('w:' + w.id)) L.flow.appendChild(K.svg('path', { d: ARTB.wirePath(tPos(w.a), tPos(w.b), i), fill: 'none', stroke: '#fff3a6', 'stroke-width': .8, 'stroke-dasharray': '1.2 1.6', class: 'flow', 'stroke-linecap': 'round' })); });
        S.c.devices.forEach(d => { if (res.active.has('d:' + d.id)) { const [a, b] = [ARTB.termPos(d, Circuit.T[d.type][0]), ARTB.termPos(d, Circuit.T[d.type][1])]; L.flow.appendChild(K.svg('path', { d: `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, fill: 'none', stroke: '#fff3a6', 'stroke-width': .8, 'stroke-dasharray': '1.2 1.6', class: 'flow', opacity: .85 })); } });
      }
      // 器件
      S.c.devices.forEach(d => {
        let g;
        if (d.type === 'battery') g = ARTB.battery(d, S); else if (d.type === 'switch') g = ARTB.switchDev(d, S);
        else if (d.type === 'lamp') g = ARTB.lamp(d, res.lit[d.id], S); else if (d.type === 'link') g = ARTB.linkDev(d, S);
        else if (d.type === 'slot') g = ARTB.slotDev(d, S); else g = ARTB.post(d);
        const inBox = cfg.box && !S.reveal && !['switch', 'lamp'].includes(d.type);
        if (inBox) return;
        const wrap = K.svg('g', { class: 'dev dev-' + d.type, 'data-dev': d.id }); wrap.appendChild(g);
        const lab = d.type === 'battery' ? null : d.type === 'post' ? null : ARTB.label(d.x, d.type === 'lamp' ? d.y + 12 : d.type === 'switch' ? d.y - 5.2 : d.y + 8, names[d.id] || d.id);
        if (lab) wrap.appendChild(lab);
        if (d.type === 'switch' && cfg.toggles && cfg.toggles.includes(d.id)) {
          wrap.setAttribute('class', 'dev dev-switch tog'); wrap.setAttribute('tabindex', '0'); wrap.setAttribute('role', 'switch');
          wrap.setAttribute('aria-checked', String(!!d.closed)); wrap.setAttribute('aria-label', (names[d.id] || '开关') + (d.closed ? '，合上' : '，断开') + '。按回车拨动');
          wrap.insertBefore(K.svg('rect', { x: d.x - 12, y: d.y - 8, width: 24, height: 17, fill: 'transparent', class: 'hit' }), wrap.firstChild);
        } else if (d.type === 'lamp') { wrap.setAttribute('role', 'img'); wrap.setAttribute('aria-label', (names[d.id] || '灯') + (res.lit[d.id] ? '亮着' : '灭着')); }
        L.devs.appendChild(wrap);
      });
      // 暗盒
      if (cfg.box && !S.reveal) {
        const b = cfg.box;
        L.box.appendChild(K.svg('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 4, fill: '#0d1a24', stroke: '#2b4a5e', 'stroke-width': .8 }));
        L.box.appendChild(K.svg('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 4, fill: 'url(#peg)', opacity: .5 }));
        L.box.appendChild(K.svg('text', { x: b.x + b.w / 2, y: b.y + b.h / 2 + 1, 'font-size': 3.4, 'text-anchor': 'middle', fill: '#5d7f93', 'font-weight': 800 }, '暗盒 · 里面怎么接看不见'));
        // 把开关和灯画到盒盖上
        [...L.devs.children].forEach(n => L.box.appendChild(n));
      }
      // 接线柱
      if (cfg.editWires && !(cfg.box && !S.reveal)) S.c.devices.forEach(d => Circuit.T[d.type].forEach(t => {
        const id = d.id + '.' + t, [x, y] = ARTB.termPos(d, t), full = degree(id) >= MAXW;
        const g = K.svg('g', { class: 'term' + (S.sel === id ? ' sel' : '') + (full ? ' full' : ''), 'data-term': id, tabindex: '0', role: 'button', 'aria-label': tName(id) + `，已接 ${degree(id)} 根线` + (S.sel === id ? '，已选中，再选一个接线柱就能接上' : '') });
        g.appendChild(K.svg('circle', { cx: x, cy: y, r: 6, fill: 'transparent', class: 'hit' }));
        g.appendChild(K.svg('circle', { cx: x, cy: y, r: 1.9, fill: S.sel === id ? '#7ff0de' : '#ffd36b', stroke: '#5a3b00', 'stroke-width': .4, class: 'knob' }));
        if (d.type === 'battery') g.appendChild(K.svg('text', { x: x + 4.3, y: y + 1, 'font-size': 2.6, fill: '#ffe7a8', 'font-weight': 900 }, t === '+' ? '正极' : '负极'));
        L.terms.appendChild(g);
      }));
      // “查一查”高亮
      if (S.trace) {
        S.trace.reached.forEach(t => { const [x, y] = tPos(t); L.over.appendChild(K.svg('circle', { cx: x, cy: y, r: 2.6, fill: 'none', stroke: '#7ff0de', 'stroke-width': .6 })); });
        if (S.trace.gap) { const [x, y] = tPos(S.trace.gap.term); L.over.appendChild(K.svg('circle', { cx: x, cy: y, r: 4.6, fill: 'none', stroke: '#ff5d5d', 'stroke-width': .9, class: 'pulse' })); }
      }
      if (drag && drag.to) { const [x, y] = tPos(drag.from); L.over.appendChild(K.svg('path', { d: `M${x} ${y} L${drag.to[0]} ${drag.to[1]}`, stroke: '#7ff0de', 'stroke-width': 1.2, 'stroke-dasharray': '1.5 1', fill: 'none', 'stroke-linecap': 'round' })); }
    }

    /* ---- 应用改动（统一校验） ---- */
    function commit(next, info) {
      const ck = Circuit.check(next);
      if (!ck.ok) { K.Sound.play('err'); K.toast(ck.msg); cfg.onReject && cfg.onReject(ck); draw(); return false; }
      const before = S.c; S.c = next; S.trace = null; draw();
      cfg.onChange && cfg.onChange(S.c, Object.assign({ before }, info || {}));
      return true;
    }
    function connect(a, b) {
      if (a === b) return false;
      const da = a.split('.')[0], db = b.split('.')[0];
      if (da === db) { K.Sound.play('err'); K.toast('两头接在同一个零件上，没有用。'); return false; }
      if (S.c.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) { K.toast('这两个接线柱已经连着了。'); return false; }
      if (degree(a) >= MAXW || degree(b) >= MAXW) { K.Sound.play('err'); K.toast('一个接线柱最多接 3 根线。'); return false; }
      const next = K.clone(S.c); next.wires.push({ id: 'w' + K.uid(), a, b });
      const ok = commit(next, { kind: 'connect', a, b });
      if (ok) { K.Sound.play('snap'); K.announce(`接上了：${tName(a)} 到 ${tName(b)}`); }
      return ok;
    }
    function removeWire(id) {
      const next = K.clone(S.c); next.wires = next.wires.filter(w => w.id !== id); S.selWire = null;
      if (commit(next, { kind: 'remove' })) { K.Sound.play('off'); K.announce('拆下了一根线'); cfg.onSelectWire && cfg.onSelectWire(null); }
    }
    function toggle(id) {
      const next = K.clone(S.c); const d = next.devices.find(x => x.id === id); d.closed = !d.closed;
      if (commit(next, { kind: 'switch', id, closed: d.closed })) K.Sound.play(d.closed ? 'on' : 'off');
    }

    /* ---- 指针交互 ---- */
    let drag = null;
    function svgPt(ev) { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const m = svg.getScreenCTM(); return m ? (q => [q.x, q.y])(p.matrixTransform(m.inverse())) : [0, 0]; }
    function termAt(ev) { const el = document.elementFromPoint(ev.clientX, ev.clientY); const t = el && el.closest && el.closest('[data-term]'); return t ? t.getAttribute('data-term') : null; }
    svg.addEventListener('pointerdown', ev => {
      const t = ev.target.closest('[data-term]');
      if (t && cfg.editWires) { drag = { from: t.getAttribute('data-term'), pid: ev.pointerId, x0: ev.clientX, y0: ev.clientY, to: null }; svg.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
    });
    svg.addEventListener('pointermove', ev => {
      if (!drag || ev.pointerId !== drag.pid) return;
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 6) { drag.to = svgPt(ev); draw(); }
    });
    svg.addEventListener('pointerup', ev => {
      if (!drag || ev.pointerId !== drag.pid) return;
      const d = drag; drag = null;
      if (d.to) { const t = termAt(ev); draw(); if (t && t !== d.from) connect(d.from, t); else K.toast('松手的时候要落在另一个接线柱上。'); }
      else pickTerm(d.from);
    });
    svg.addEventListener('pointercancel', () => { drag = null; draw(); });
    svg.addEventListener('click', ev => {
      const w = ev.target.closest('[data-wire]');
      if (w && cfg.editWires) { S.selWire = S.selWire === w.getAttribute('data-wire') ? null : w.getAttribute('data-wire'); S.sel = null; draw(); cfg.onSelectWire && cfg.onSelectWire(S.selWire); return; }
      const sw = ev.target.closest('.tog'); if (sw) { toggle(sw.getAttribute('data-dev')); return; }
    });
    function pickTerm(t) {
      if (!S.sel) { S.sel = t; S.selWire = null; K.Sound.play('tap'); draw(); focusTerm(t); K.announce('选中了' + tName(t) + '，再选一个接线柱'); cfg.onSelectTerm && cfg.onSelectTerm(t); return; }
      if (S.sel === t) { S.sel = null; draw(); focusTerm(t); cfg.onSelectTerm && cfg.onSelectTerm(null); return; }
      const a = S.sel; S.sel = null; connect(a, t); focusTerm(t); cfg.onSelectTerm && cfg.onSelectTerm(null);
    }
    function focusTerm(t) { setTimeout(() => { const n = svg.querySelector(`[data-term="${t}"]`); if (n && document.activeElement && svg.contains(document.activeElement)) n.focus(); }, 0); }
    svg.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter' && ev.key !== ' ') { if ((ev.key === 'Delete' || ev.key === 'Backspace') && S.selWire) removeWire(S.selWire); return; }
      const t = ev.target.closest && ev.target.closest('[data-term]'); const sw = ev.target.closest && ev.target.closest('.tog');
      if (t) { ev.preventDefault(); pickTerm(t.getAttribute('data-term')); }
      else if (sw) { ev.preventDefault(); const id = sw.getAttribute('data-dev'); toggle(id); setTimeout(() => { const n = svg.querySelector(`[data-dev="${id}"]`); if (n) n.focus(); }, 0); }
    });

    function fit() {
      const host = root.parentElement; if (!host) return;
      const cs = getComputedStyle(host);
      const aw = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let ah = host.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      [...host.children].forEach(ch => { if (ch !== root && getComputedStyle(ch).position !== 'absolute') ah -= ch.offsetHeight + (parseFloat(cs.rowGap) || 0); });
      if (!aw || ah <= 0) return;
      const w = Math.max(140, Math.min(aw, ah * ARTB.W / ARTB.H));
      root.style.width = w + 'px'; root.style.height = (w * ARTB.H / ARTB.W) + 'px';
    }
    const ro = new ResizeObserver(fit); setTimeout(() => { if (root.parentElement) ro.observe(root.parentElement); fit(); }, 0);
    draw();
    return {
      el: root, svg,
      get circuit() { return S.c; }, get result() { return res; }, get selWire() { return S.selWire; },
      set(c, silent) { S.c = K.clone(c); S.trace = null; S.sel = null; S.selWire = null; draw(); if (!silent && cfg.onChange) cfg.onChange(S.c, {}); },
      tryApply(next, info) { return commit(K.clone(next), info); },
      connect, removeWire, toggle,
      setExplain(b) { S.explain = b; draw(); }, setReveal(b) { S.reveal = b; draw(); },
      showTrace(tr) { S.trace = tr; draw(); },
      wireLabel(w) { return tName(w.a) + ' — ' + tName(w.b); },
      destroy() { ro.disconnect(); }
    };
  }
  /* 小缩略图：只画灯的亮灭（证据卡用） */
  function lampsChip(code, labels) {
    const s = K.el('span', { class: 'lampchip' });
    code.split('').forEach((c, i) => s.appendChild(K.el('i', { class: c === '1' ? 'on' : '', title: labels[i] }, labels[i])));
    return s;
  }
  return { Board, lampsChip };
})();
