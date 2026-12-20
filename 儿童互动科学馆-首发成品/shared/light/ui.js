/* ==========================================================
   光影两款共用的界面件：读数、微调按钮、视角条、变化解释、我来出一题、设置。
   用 LUI.make({ N, store, router, APP, D }) 取得一组绑定好名字和存档的函数。
   ========================================================== */
"use strict";
const LUI = (function () {
  function make(ctx) {
    const { N, store, router, APP, D } = ctx;
  const obs = sc => Shadow.observe(sc), near = (a, b) => Math.abs(a - b) < 0.011, fmt = K.fmt;
  const one = sc => { const o = obs(sc).outlines; return o.length === 1 ? o[0] : null; };
  const shOf = (sc, propId) => obs(sc).shadows.find(s => s.propId === propId);
  function describe(sc) {
    const ob = obs(sc); if (!ob.lit) return '灯都没亮';
    if (!ob.outlines.length) return '幕布上没有影子';
    if (ob.outlines.length === 1 && ob.shadows.length === 1) return `影子 ${fmt(ob.outlines[0].width)} 格宽，中心 ${fmt(ob.outlines[0].center)}` + (Math.abs(ob.shadows[0].cy) > .01 ? `，高低 ${fmt(ob.shadows[0].cy)}` : '');
    return `${ob.outlines.length} 片影子：` + ob.outlines.map(o => `中心 ${fmt(o.center)}、宽 ${fmt(o.width)}`).join('；');
  }
  const WHY = {
    'prop-depth': '小兔离灯越近，从灯出发、擦过它两边的光线张得越开，落到幕布上就越宽。',
    'lamp-move': '灯、小兔的边和影子的边总在一条直线上。灯往一边挪，影子就往另一边跑。',
    'lamp-height': '上下也一样：灯往上，影子往下；灯往下，影子往上。',
    'lamp-switch': '每一盏亮着的灯都会被小兔挡出一个影子。',
    'cover': '遮住一盏灯，就少了这盏灯挡出的那道影子。',
    'prop-size': '道具变宽，挡住的光也跟着变宽。', 'prop-x': '小兔横着挪，影子也跟着挪。'
  };
  function explain(before, after, withWhy) {
    const df = Shadow.diff(before, after, N); if (!df.changes.length) return null;
    const a = obs(before), b = obs(after); const parts = [];
    if (a.shadows.length === b.shadows.length && a.shadows.every((s, i) => s.lampId === b.shadows[i].lampId && s.propId === b.shadows[i].propId)) {
      a.shadows.forEach((sa, i) => {
        const sb = b.shadows[i]; if (!sb) return; const who = a.shadows.length > 1 ? (a.lit === 1 ? (N[sa.propId] || '道具') + '的影子' : (N[sa.lampId] || '') + '的影') : '影子';
        if (!near(sa.width, sb.width)) parts.push(`${who}从 <b>${fmt(sa.width)} 格</b>变到 <b>${fmt(sb.width)} 格</b>宽`);
        if (!near(sa.center, sb.center)) parts.push(`${who}中心从 <b>${fmt(sa.center)}</b> 跑到 <b>${fmt(sb.center)}</b>`);
        if (!near(sa.cy, sb.cy)) parts.push(`${who}高低从 <b>${fmt(sa.cy)}</b> 变到 <b>${fmt(sb.cy)}</b>`);
      });
      if (b.darkWidth !== null && a.darkWidth !== null && !near(a.darkWidth, b.darkWidth)) parts.push(`最黑的一块从 <b>${fmt(a.darkWidth)} 格</b>变到 <b>${fmt(b.darkWidth)} 格</b>`);
    } else parts.push(`幕布上从“${describe(before)}”变成了“<b>${describe(after)}</b>”`);
    let s = `你${df.text}，${parts.length ? parts.join('，') : '影子没有变化'}。`;
    if (withWhy && WHY[df.changes[0].kind]) s += `<br><span class="muted">看原因：${WHY[df.changes[0].kind]}</span>`;
    return s;
  }
  function readouts(sc, edit, hl, opt) {
    const ob = obs(sc), box = K.el('div', { class: 'readouts' }); opt = opt || {};
    const R = (k, v, t, h) => box.appendChild(K.el('div', { class: 'readout' + (h ? ' hl' : ''), 'data-r': k }, K.el('b', { text: v }), K.el('span', { text: t })));
    if (opt.outlines) { ob.outlines.forEach((o, i) => R('o' + i, fmt(o.center), ob.outlines.length > 1 ? `第 ${i + 1} 片中心 · 宽 ${fmt(o.width)}` : `影子中心 · 宽 ${fmt(o.width)}`)); if (!ob.outlines.length) R('none', '—', ob.lit ? '没有影子' : '灯没亮'); }
    else if (ob.shadows.length === 1) { R('width', fmt(ob.shadows[0].width), '影子宽（格）', hl === 'w'); R('center', fmt(ob.shadows[0].center), '影子中心', hl === 'c'); if (hl === 'y' || Math.abs(ob.shadows[0].cy) > .01) R('cy', fmt(ob.shadows[0].cy), '影子高低', hl === 'y'); }
    else if (ob.lit === 1 && sc.props.length > 1) ob.shadows.forEach(s => R('w-' + s.propId, fmt(s.width), (N[s.propId] || '') + '的影子宽', hl === 'each'));
    else { ob.outlines.forEach((o, i) => R('o' + i, fmt(o.center), `第 ${i + 1} 片 · 宽 ${fmt(o.width)}`)); if (ob.darkWidth !== null) R('dark', fmt(ob.darkWidth), '最黑一块宽', hl === 'dark'); if (!ob.outlines.length) R('none', '—', ob.lit ? '没有影子' : '灯没亮'); }
    sc.props.filter(p => edit && edit[p.id] && edit[p.id].d).forEach(p => R('d-' + p.id, fmt(p.d), (N[p.id] || '道具') + '离灯'));
    sc.props.filter(p => edit && edit[p.id] && edit[p.id].x).forEach(p => R('px-' + p.id, fmt(p.x), (N[p.id] || '道具') + '左右'));
    sc.lamps.filter(l => edit && edit[l.id] && edit[l.id].x).forEach(l => R('x-' + l.id, fmt(l.x), (N[l.id] || '灯') + '左右'));
    sc.lamps.filter(l => edit && edit[l.id] && edit[l.id].y).forEach(l => R('y-' + l.id, fmt(l.y || 0), (N[l.id] || '灯') + '高低'));
    return box;
  }
  function nudgeBar(stage, edit) {
    const ids = Object.keys(edit); if (!ids.length) return null;
    const id = stage.selected && edit[stage.selected] ? stage.selected : ids[0]; if (stage.selected !== id) stage.select(id);
    const e = edit[id], row = K.el('div', { class: 'ctl-row' });
    if (ids.length > 1) row.appendChild(K.seg(ids.map(k => [k, N[k] || k]), id, v => stage.select(v), '选择要移动的物体'));
    const nb = (lab, a, b, ka, kb, axis, ta, tb) => K.el('div', { class: 'nudge' }, K.el('button', { 'aria-label': (N[id] || '') + ta, 'data-k': ka, onclick: () => stage.nudge(id, axis, -1) }, a), K.el('span', { class: 'label', text: lab }), K.el('button', { 'aria-label': (N[id] || '') + tb, 'data-k': kb, onclick: () => stage.nudge(id, axis, 1) }, b));
    if (e.x) row.appendChild(nb('左右', '◀', '▶', 'left', 'right', 'x', '向左', '向右'));
    if (e.d) row.appendChild(nb('近灯 · 近幕布', '近', '远', 'closer', 'farther', 'd', '靠近灯', '靠近幕布'));
    if (e.y) row.appendChild(nb('降低 · 升高', '▼', '▲', 'lower', 'higher', 'y', '降低', '升高'));
    return row;
  }
  function viewBar(stage, cur, onPick) {
    const bar = K.el('div', { class: 'viewbar', role: 'group', 'aria-label': '视角' });
    [['audience', '观众席'], ['side', '侧面看光路'], ['top', '俯视'], ['screen', '看幕布']].forEach(([v, t]) => bar.appendChild(K.el('button', { 'aria-pressed': String(stage.view === v), 'data-view': v, onclick: ev => { stage.setView(v); bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); onPick && onPick(v); } }, t)));
    stage.el.appendChild(bar); return bar;
  }
  const screen = (cls, ...k) => K.el('section', { class: 'screen ' + (cls || '') }, ...k);
  const lockChips = list => K.el('div', { class: 'locks' }, list.map(t => K.el('span', { class: 'chip lock' }, t)));
    function describeOutlines(sc) {   // 只用轮廓描述（记录仪口径，不提亮暗和来源）
      const o = obs(sc).outlines; if (!obs(sc).lit) return '灯都没亮'; if (!o.length) return '没有影子';
      return o.length === 1 ? `影子 ${fmt(o[0].width)} 格宽，中心 ${fmt(o[0].center)}` : `${o.length} 道影子：` + o.map(x => `中心 ${fmt(x.center)}、宽 ${fmt(x.width)}`).join('；');
    }
    function addPuzzle(startScene) {
  /* ======================= 我来出一题 ======================= */
      router.add('puzzle', () => {
        const P = store.data.puzzle || (store.data.puzzle = { phase: 'make', scene: K.clone(startScene), target: null, solution: null, solve: null });
        const edit = { C: { x: [-3, 3], y: [-1.5, 1.5] }, P: { d: [3, 9] } };
        const hist = K.History(); let msg = '', kind = 'info', stage = null;
        const node = screen(''), work = K.el('div', { class: 'work' }), dock = K.el('div', { class: 'dock panel' });
        node.append(K.topbar({ title: '我来出一题', sub: '定格一个影子，交给家人还原', onBack: () => router.back(), app: APP }), work);
        const cur = () => P.phase === 'make' ? P.scene : P.solve;
        function build() {
          if (stage) { stage.destroy(); stage = null; } K.clear(work);
          if (P.phase === 'handoff') {
            work.appendChild(K.el('div', { class: 'scroll grow', style: { padding: '20px', display: 'grid', placeItems: 'center' } }, K.el('div', { class: 'card', style: { maxWidth: '460px', textAlign: 'center' } },
              K.el('h2', { text: '题目出好了！' }), K.el('p', { text: '把设备交给家人。答题的人只看得到幕布上的目标框，看不到你是怎么摆的。影子一样就算对。' }),
              K.el('button', { class: 'btn primary block', 'data-k': 'start-solve', onclick: () => { P.phase = 'solve'; P.solve = K.clone(startScene); msg = ''; hist.clear(); store.save(); build(); } }, '我是答题的人，开始'))));
            return;
          }
          stage = STAGE3D.Stage({ scene: cur(), edit, names: N, selected: 'P', vmark: true, target: P.phase === 'solve' ? [P.target] : null,
            onChange: (sc, fin, info) => { if (!fin) return; if (info.before) hist.push(info.before); if (P.phase === 'make') P.scene = K.clone(sc); else P.solve = K.clone(sc); msg = explain(info.before || sc, sc, false) || ''; kind = 'info'; store.save(); renderDock(); },
            onSelect: () => renderDock() });
          viewBar(stage); work.append(K.el('div', { class: 'stage' }, stage.el), dock); renderDock();
        }
        function renderDock() {
          K.clear(dock);
          if (P.phase === 'make') {
            dock.appendChild(K.sayBox(msg || '出题人：挪灯（左右、高低）和小兔，摆出一个你想让家人还原的影子，然后点“定格成题目”。', kind));
            dock.appendChild(readouts(P.scene, edit)); const nb = nudgeBar(stage, edit); if (nb) dock.appendChild(nb);
            dock.appendChild(K.el('div', { class: 'ctl-row' },
              K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.scene = pr; stage.setScene(pr, true); store.save(); renderDock(); } } }, '↩ 撤销'),
              K.el('button', { class: 'btn primary grow', 'data-k': 'freeze-target', onclick: () => { const s = obs(P.scene).shadows[0]; if (!s) return; P.target = { width: s.width, center: s.center, cy: s.cy }; P.solution = K.clone(P.scene); P.phase = 'handoff'; msg = ''; hist.clear(); K.Sound.play('shot'); store.save(); build(); } }, '定格成题目')));
          } else {
            const s = obs(P.solve).shadows[0];
            dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: `还原目标：宽 ${fmt(P.target.width)} 格，中心 ${fmt(P.target.center)}，高低 ${fmt(P.target.cy)}` })));
            dock.appendChild(K.sayBox(msg || '答题的人：让幕布上的影子和绿色虚线框完全重合。', kind));
            dock.appendChild(readouts(P.solve, edit, 'w')); const nb = nudgeBar(stage, edit); if (nb) dock.appendChild(nb);
            dock.appendChild(K.el('div', { class: 'ctl-row' },
              K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.solve = pr; stage.setScene(pr, true); store.save(); renderDock(); } } }, '↩ 撤销'),
              K.el('button', { class: 'btn small', 'data-k': 'show-solution', onclick: async () => { if (await K.confirm('看原解？', '看了就知道出题人是怎么摆的。确定要看吗？', '看原解')) { const so = P.solution; msg = `出题人的摆法：灯左右 ${fmt(so.lamps[0].x)}、高低 ${fmt(so.lamps[0].y || 0)}，小兔离灯 ${fmt(so.props[0].d)} 格。`; kind = 'info'; renderDock(); } } }, '看原解'),
              K.el('button', { class: 'btn small ghost', 'data-k': 'new-round', onclick: () => { Object.assign(P, { phase: 'make', scene: K.clone(startScene), target: null, solution: null, solve: null }); hist.clear(); msg = ''; store.save(); build(); } }, '再来一局')));
            dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'check-puzzle', onclick: () => {
              if (s && near(s.width, P.target.width) && near(s.center, P.target.center) && near(s.cy, P.target.cy)) { msg = '完全重合！影子一样就算对。'; kind = 'ok'; K.Sound.play('win'); K.confetti(); }
              else { msg = s ? `现在宽 ${fmt(s.width)}、中心 ${fmt(s.center)}、高低 ${fmt(s.cy)}；目标宽 ${fmt(P.target.width)}、中心 ${fmt(P.target.center)}、高低 ${fmt(P.target.cy)}。${!near(s.width, P.target.width) ? '先把宽度对上：宽度只和小兔离灯多远有关。' : '宽度对了，再挪灯对准位置。'}` : '现在没有影子。'; kind = 'bad'; K.Sound.play('err'); }
              renderDock();
            } }, '✓ 核对'));
          }
        }
        build();
        return { node, cleanup: () => stage && stage.destroy() };
      });

    }
    function addSettings(wipeText) {
  /* ======================= 设置 ======================= */
      router.add('settings', () => {
        const s = store.data.settings;
        const col = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px 24px', maxWidth: '560px', margin: '0 auto', width: '100%' } });
        col.appendChild(K.el('div', { class: 'card' }, K.el('div', { class: 'ctl-row' }, K.toggle('静音', s.muted, b => { s.muted = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-mute' }), K.toggle('减少动态效果', s.reduceMotion, b => { s.reduceMotion = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-motion' }))));
        col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '存档' }),
          K.el('p', { class: 'muted', 'data-k': 'storage-state', text: store.available ? '进度自动保存在这台设备的这个浏览器里，不会上传，也不能跨设备同步。' : '这个浏览器现在不能存档：可以正常玩，但关掉后进度不会保留。' }),
          K.el('button', { class: 'btn ghost', 'data-k': 'wipe', onclick: async () => { if (!await K.confirm('清除全部存档？', wipeText, '继续')) return; if (!await K.confirm('真的要清除吗？', '清除后不能恢复。', '确定清除')) return; store.wipe(); K.applySettings(store.data.settings); K.toast('存档已清除'); router.reset('home'); } }, '清除存档')));
        col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '关于' }), K.el('p', { class: 'muted', text: `${D.product.sub}《${D.product.title}》v${D.product.version}。单文件离线运行，无登录、无广告、无数据上传。3D 引擎 three.js（MIT 许可），其余图形和文字均为原创。` })));
        return screen('', K.topbar({ title: '设置', onBack: () => router.back() }), K.el('div', { class: 'scroll grow' }, col));
      });

    }
    function boot() {
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !K.modalOpen && router.cur && router.cur.name !== 'home') router.back(); });
  router.reset('home');
  if (!store.available) setTimeout(() => K.toast('这个浏览器不能存档：可以玩，但本次进度不会保存'), 800);
    }
    return { obs, near, fmt, one, shOf, describe, describeOutlines, explain, readouts, nudgeBar, viewBar, screen, lockChips, addPuzzle, addSettings, boot, WHY };
  }
  return { make };
})();
