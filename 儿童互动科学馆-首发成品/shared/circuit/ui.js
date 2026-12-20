/* ==========================================================
   电路两款共用的界面件：器件/接线柱名称、亮灭描述、动作解释、接线面板（点按/键盘替代）、
   查一查、定格对比、我来出一题、设置、启动。用 CUI.make({ N, store, router, APP, D }) 取得。
   ========================================================== */
"use strict";
const CUI = (function () {
  function make(ctx) {
    const { N, store, router, APP, D } = ctx;
    const screen = (cls, ...k) => K.el('section', { class: 'screen ' + (cls || '') }, ...k);
    const lockChips = list => K.el('div', { class: 'locks' }, list.map(t => K.el('span', { class: 'chip lock' }, t)));
    const lampsOf = c => c.devices.filter(d => d.type === 'lamp');
    const switchesOf = c => c.devices.filter(d => d.type === 'switch');
    const termLabel = term => { const [id, t] = term.split('.'); const d = (ctx.devOf || (() => null))(id); const n = N[id] || id; return t === 'p' ? n : n + CART3D.TERM_NAMES[t]; };
    function describeLit(c, r) {
      r = r || Circuit.solve(c); const ls = lampsOf(c);
      if (!ls.length) return '';
      return ls.map(l => (N[l.id] || '灯') + (l.removed ? '被拧下' : r.lit[l.id] ? '亮' : '灭')).join('、');
    }
    const litCode = (c, ids) => { const r = Circuit.solve(c); return ids.map(i => r.lit[i] ? '1' : '0').join(''); };
    const swCode = (c, ids) => ids.map(i => c.devices.find(d => d.id === i).closed ? '1' : '0').join('');
    function explain(before, after) {
      const df = Circuit.diff(before, after, N); if (!df.changes.length) return null;
      const a = describeLit(before), b = describeLit(after);
      return `你${df.text}，${a === b ? '灯的亮灭没有变：' + b : '结果从“' + a + '”变成了“<b>' + b + '</b>”'}。`;
    }
    /* 把一个动作应用到电路上；不合法（短路、绕过灯）就拒绝 */
    let wid = 1000;
    function apply(c, a) {
      const n = K.clone(c);
      if (a.type === 'connect') {
        if (a.a === a.b) return { ok: false, msg: '要接在两个不同的接线柱上。' };
        if ((n.wires || []).some(w => (w.a === a.a && w.b === a.b) || (w.a === a.b && w.b === a.a))) return { ok: false, msg: '这两个接线柱之间已经有一根线了。' };
        n.wires = (n.wires || []).concat({ id: 'w' + K.uid(), a: a.a, b: a.b, color: (n.wires || []).length });
      } else if (a.type === 'remove') { n.wires = (n.wires || []).filter(w => w.id !== a.id); }
      else if (a.type === 'toggle') { const d = n.devices.find(x => x.id === a.id); if (!d || d.type !== 'switch') return { ok: false }; d.closed = !d.closed; }
      else if (a.type === 'lamp') { const d = n.devices.find(x => x.id === a.id); if (!d) return { ok: false }; d.removed = !d.removed; }
      else if (a.type === 'material') { const d = n.devices.find(x => x.id === a.id); d.material = a.material; }
      else if (a.type === 'part') { const d = n.devices.find(x => x.id === a.id); d.part = a.part; }
      const ck = Circuit.check(n);
      if (!ck.ok) return { ok: false, msg: ck.msg, danger: true };
      return { ok: true, c: n };
    }
    /* 查一查：从正极沿已经接通的部分走，说出缺口在哪 */
    function traceMsg(c) {
      const t = Circuit.trace(c); if (!t) return '';
      if (t.complete) return '从电池正极出发，已经能沿着接好的路走回负极了。';
      const wires = c.wires || [], reached = t.reached;
      const inner = term => { const [id] = term.split('.'); const d = c.devices.find(x => x.id === id); if (!d || d.type === 'battery' || d.type === 'post') return 0; if (d.type === 'lamp') return d.faulty || d.removed ? 0 : 1; return Circuit.devConducts(d) ? 1 : 0; };
      const deg = term => wires.filter(w => w.a === term || w.b === term).length + inner(term);
      // 走到头的接线柱：除了来的那条路，再没有别的路
      const ends = reached.filter(x => !x.endsWith('.+') && deg(x) <= 1);
      const pick = ends[ends.length - 1] || reached[reached.length - 1];
      const [id] = pick.split('.'); const d = c.devices.find(x => x.id === id); const n = N[id] || id;
      if (d.type === 'switch' && !d.closed) return `从正极出发，走到<b>${n}</b>就过不去了：开关是断开的。`;
      if (d.type === 'slot') return `走到<b>缺口</b>就过不去了：里面的东西不导电，或者是空的。`;
      if (d.type === 'lamp' && d.removed) return `走到<b>${n}</b>就过不去了：灯泡被拧下了。`;
      return `从正极出发，走到<b>${termLabel(pick)}</b>就断了：这里没有接着往下走的线，回不到电池负极。`;
    }
    /* 接线面板：两个下拉框选起点和终点（键盘、读屏都能用），再列出已接的线，可拆 */
    function wiringPanel(c, onAct, opt) {
      opt = opt || {};
      const terms = []; c.devices.forEach(d => Object.keys(CART3D.TERMS[d.type]).forEach(t => terms.push(d.id + '.' + t)));
      const mk = (k, lab) => K.el('select', { class: 'sel', 'data-k': k, 'aria-label': lab }, K.el('option', { value: '', text: lab }), terms.map(t => K.el('option', { value: t, text: termLabel(t) })));
      const s1 = mk('wire-from', '从哪个接线柱'), s2 = mk('wire-to', '接到哪个接线柱');
      const box = K.el('details', { class: 'wirepanel', open: opt.open ? true : null }, K.el('summary', { text: '用列表接线 / 拆线（也可以直接在 3D 板上拖线）' }),
        K.el('div', { class: 'ctl-row' }, s1, s2, K.el('button', { class: 'btn small', 'data-k': 'wire-add', onclick: () => { if (s1.value && s2.value) onAct({ type: 'connect', a: s1.value, b: s2.value }); } }, '接上')),
        K.el('div', { class: 'wirelist' }, (c.wires || []).map(w => K.el('div', { class: 'wirerow' }, K.el('span', { text: `${termLabel(w.a)} — ${termLabel(w.b)}` }), K.el('button', { class: 'btn small ghost', 'data-k': 'unwire-' + w.id, 'aria-label': '拆掉这根线', onclick: () => onAct({ type: 'remove', id: w.id }) }, '拆掉')))));
      box.addEventListener('toggle', () => { wiringPanel.open = box.open; });
      if (wiringPanel.open) box.open = true;
      return box;
    }
    function switchBar(c, onAct, ids) {
      const sw = switchesOf(c).filter(d => !ids || ids.includes(d.id));
      return K.el('div', { class: 'ctl-row' }, sw.map(d => K.toggle(`${N[d.id] || '开关'}${d.closed ? '合上' : '断开'}`, !!d.closed, () => onAct({ type: 'toggle', id: d.id }), { 'data-k': 'sw-' + d.id })));
    }
    function lampChips(c, r) {
      r = r || Circuit.solve(c);
      return K.el('div', { class: 'readouts' }, lampsOf(c).map(l => K.el('div', { class: 'readout lampr' + (r.lit[l.id] ? ' on' : ''), 'data-r': 'lamp-' + l.id }, K.el('b', { text: l.removed ? '拧下' : r.lit[l.id] ? '亮' : '灭' }), K.el('span', { text: N[l.id] || '灯' }))));
    }
    function viewBar(stage) {
      const bar = K.el('div', { class: 'viewbar', role: 'group', 'aria-label': '视角' });
      [['bench', '斜着看'], ['top', '俯视'], ['low', '侧面低角度']].forEach(([v, t]) => bar.appendChild(K.el('button', { 'aria-pressed': String(stage.view === v), 'data-view': v, onclick: ev => { stage.setView(v); bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); } }, t)));
      stage.el.appendChild(bar); return bar;
    }
    /* ---------- 我来出一题：双灯接法 + 两次开关记录，家人用任意满足两条记录的接法还原 ---------- */
    function addPuzzle(board, presets) {
      router.add('puzzle', () => {
        const P = store.data.puzzle || (store.data.puzzle = { phase: 'make', c: K.clone(presets[0].c), recs: [], solve: null, solution: null });
        const sw = switchesOf(board).map(d => d.id), ls = lampsOf(board).map(d => d.id);
        const hist = K.History(); let msg = '', kind = 'info', stage = null;
        const node = screen(''), work = K.el('div', { class: 'work' }), dock = K.el('div', { class: 'dock panel' });
        node.append(K.topbar({ title: '我来出一题', sub: '记下两次开关的结果，让家人接出一样的效果', onBack: () => router.back(), app: APP }), work);
        const cur = () => P.phase === 'make' ? P.c : P.solve;
        const setCur = c => { if (P.phase === 'make') P.c = c; else P.solve = c; };
        const recText = r => `开关 ${sw.map((id, i) => (N[id]) + (r.sw[i] === '1' ? '合' : '断')).join('、')} → ${ls.map((id, i) => N[id] + (r.lit[i] === '1' ? '亮' : '灭')).join('、')}`;
        function onAct(a) {
          if (a.type === 'selectWire' || (a.type === 'lamp')) { renderDock(); return; }
          const r = apply(cur(), a); if (!r.ok) { if (r.msg) { msg = r.msg; kind = 'warn'; K.Sound.play('err'); renderDock(); } return; }
          hist.push(cur()); const b = cur(); setCur(r.c); stage.setCircuit(r.c); msg = explain(b, r.c) || ''; kind = 'info'; K.Sound.play(a.type === 'toggle' ? 'tick' : 'snap'); store.save(); renderDock();
        }
        function build() {
          if (stage) { stage.destroy(); stage = null; } K.clear(work);
          if (P.phase === 'handoff') {
            work.appendChild(K.el('div', { class: 'scroll grow', style: { padding: '20px', display: 'grid', placeItems: 'center' } }, K.el('div', { class: 'card', style: { maxWidth: '460px', textAlign: 'center' } },
              K.el('h2', { text: '题目出好了' }), K.el('p', { text: '把设备交给家人。答题的人只看得到两条开关记录，看不到你的接法。只要接出来两条记录都对得上，就算答对，不要求和你一模一样。' }),
              K.el('div', { class: 'recs' }, P.recs.map((r, i) => K.el('p', { class: 'muted', text: `记录 ${i + 1}：${recText(r)}` }))),
              K.el('button', { class: 'btn primary block', 'data-k': 'start-solve', onclick: () => { P.phase = 'solve'; P.solve = K.clone(Object.assign({}, board, { wires: [] })); msg = ''; hist.clear(); store.save(); build(); } }, '我是答题的人，开始'))));
            return;
          }
          stage = CSTAGE.Stage({ circuit: cur(), names: N, explain: P.phase === 'make', onAction: onAct });
          viewBar(stage); work.append(K.el('div', { class: 'stage' }, stage.el), dock); renderDock();
        }
        function renderDock() {
          K.clear(dock); const c = cur();
          if (P.phase === 'make') {
            dock.appendChild(K.sayBox(msg || '出题人：先选一种接法（也可以自己改线），拨开关，按“记下这次结果”记两次不同的开关状态。', kind));
            dock.appendChild(K.el('div', { class: 'ctl-row' }, K.seg(presets.map((p, i) => [i, p.name]), -1, i => { hist.push(P.c); P.c = K.clone(presets[i].c); P.recs = []; stage.setCircuit(P.c); msg = '换成了“' + presets[i].name + '”。'; store.save(); renderDock(); }, '接法')));
            dock.appendChild(lampChips(c)); dock.appendChild(switchBar(c, onAct));
            dock.appendChild(K.el('div', { class: 'recs' }, P.recs.map((r, i) => K.el('div', { class: 'chip info', 'data-k': 'rec-' + i }, `记录 ${i + 1}：${recText(r)}`))));
            dock.appendChild(K.el('div', { class: 'ctl-row' },
              K.el('button', { class: 'btn small', 'data-k': 'record', onclick: () => { const r = { sw: swCode(c, sw), lit: litCode(c, ls) }; if (P.recs.some(x => x.sw === r.sw)) { msg = '这种开关状态已经记过了。换一种拨法再记。'; kind = 'warn'; renderDock(); return; } P.recs = P.recs.concat(r).slice(-2); K.Sound.play('shot'); msg = '记下了：' + recText(r); kind = 'ok'; store.save(); renderDock(); } }, '记下这次结果'),
              K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.c = pr; stage.setCircuit(pr); store.save(); renderDock(); } } }, '↩ 撤销')));
            dock.appendChild(wiringPanel(c, onAct));
            dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'freeze-target', disabled: P.recs.length === 2 ? null : true, onclick: () => { P.solution = K.clone(P.c); P.phase = 'handoff'; hist.clear(); msg = ''; K.Sound.play('shot'); store.save(); build(); } }, P.recs.length === 2 ? '出好了，交给家人' : `还要记 ${2 - P.recs.length} 次`));
          } else {
            dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: '接线，让下面两条记录都对得上' })));
            dock.appendChild(K.el('div', { class: 'recs' }, P.recs.map((r, i) => K.el('div', { class: 'chip info' }, `记录 ${i + 1}：${recText(r)}`))));
            dock.appendChild(K.sayBox(msg || '答题的人：在板上接线、拨开关试一试，再按“核对”。', kind));
            dock.appendChild(lampChips(c)); dock.appendChild(switchBar(c, onAct)); dock.appendChild(wiringPanel(c, onAct));
            dock.appendChild(K.el('div', { class: 'ctl-row' },
              K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.solve = pr; stage.setCircuit(pr); store.save(); renderDock(); } } }, '↩ 撤销'),
              K.el('button', { class: 'btn small', 'data-k': 'show-solution', onclick: async () => { if (await K.confirm('看原解？', '看了就知道出题人是怎么接的。确定要看吗？', '看原解')) { msg = '出题人的接法：' + (P.solution.wires || []).map(w => termLabel(w.a) + '—' + termLabel(w.b)).join('；'); kind = 'info'; renderDock(); } } }, '看原解'),
              K.el('button', { class: 'btn small ghost', 'data-k': 'new-round', onclick: () => { Object.assign(P, { phase: 'make', c: K.clone(presets[0].c), recs: [], solve: null, solution: null }); hist.clear(); msg = ''; store.save(); build(); } }, '再来一局')));
            dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'check-puzzle', onclick: () => {
              const bad = P.recs.map(r => { const t = K.clone(c); sw.forEach((id, i) => { t.devices.find(d => d.id === id).closed = r.sw[i] === '1'; }); return { r, got: litCode(t, ls) }; }).filter(x => x.got !== x.r.lit);
              if (!bad.length) { msg = '两条记录都对得上！接法不一定和出题人一样，效果一样就算对。'; kind = 'ok'; K.Sound.play('win'); K.confetti(); }
              else { const x = bad[0]; msg = `按记录把开关拨成 ${sw.map((id, i) => N[id] + (x.r.sw[i] === '1' ? '合' : '断')).join('、')} 时，你的接法是 ${ls.map((id, i) => N[id] + (x.got[i] === '1' ? '亮' : '灭')).join('、')}，记录里是 ${ls.map((id, i) => N[id] + (x.r.lit[i] === '1' ? '亮' : '灭')).join('、')}。`; kind = 'bad'; K.Sound.play('err'); }
              renderDock();
            } }, '✓ 核对'));
          }
        }
        build();
        return { node, cleanup: () => stage && stage.destroy() };
      });
    }
    function addSettings(wipeText) {
      router.add('settings', () => {
        const s = store.data.settings;
        const col = K.el('div', { class: 'prog-list' });
        col.appendChild(K.el('div', { class: 'card' }, K.el('div', { class: 'ctl-row' }, K.toggle('静音', s.muted, b => { s.muted = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-mute' }), K.toggle('减少动态效果', s.reduceMotion, b => { s.reduceMotion = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-motion' }))));
        col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '存档' }),
          K.el('p', { class: 'muted', 'data-k': 'storage-state', text: store.available ? '进度自动保存在这台设备的这个浏览器里，不会上传，也不能跨设备同步。' : '这个浏览器现在不能存档：可以正常玩，但关掉后进度不会保留。' }),
          K.el('button', { class: 'btn ghost', 'data-k': 'wipe', onclick: async () => { if (!await K.confirm('清除全部存档？', wipeText, '继续')) return; if (!await K.confirm('真的要清除吗？', '清除后不能恢复。', '确定清除')) return; store.wipe(); K.applySettings(store.data.settings); K.toast('存档已清除'); router.reset('home'); } }, '清除存档')));
        col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '安全说明' }), K.el('p', { class: 'muted', text: '这里的电池、灯和导线都是屏幕里的低压模拟装置，只表现通和断。请不要用家里的插座、电线去做这些实验。' })));
        col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '关于' }), K.el('p', { class: 'muted', text: `${D.product.sub}《${D.product.title}》v${D.product.version}。单文件离线运行，无登录、无广告、无数据上传。3D 引擎 three.js（MIT 许可），其余图形和文字均为原创。` })));
        return screen('', K.topbar({ title: '设置', onBack: () => router.back() }), K.el('div', { class: 'scroll grow' }, col));
      });
    }
    function boot() {
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !K.modalOpen && router.cur && router.cur.name !== 'home') router.back(); });
      router.reset('home');
      if (!store.available) setTimeout(() => K.toast('这个浏览器不能存档：可以玩，但本次进度不会保存'), 800);
    }
    return { screen, lockChips, lampsOf, switchesOf, termLabel, describeLit, litCode, swCode, explain, apply, traceMsg, wiringPanel, switchBar, lampChips, viewBar, addPuzzle, addSettings, boot };
  }
  return { make };
})();
