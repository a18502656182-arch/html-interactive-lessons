/* ==========================================================
   电力实验室 · 探案篇《谁关了另一盏灯》——案件引擎与页面
   两种案件：swap（一次只换一件排查故障，修好后结案）、darkbox（暗盒测试 + 复原台对照 + 核对，必要时按委托修好）。
   所有亮灭都由 Circuit.solve 按真实接线算出；暗盒里的线只是不显示。
   ========================================================== */
"use strict";
(function () {
  const D = DATA, N = D.names;
  const DEF = { v: D.product.v, settings: { muted: false, reduceMotion: false }, cases: {}, puzzle: null, last: null };
  const store = K.makeStore(D.product.storeKey, DEF);
  K.applySettings(store.data.settings);
  const router = K.Router(document.getElementById('app'), e => { if (['case', 'puzzle'].includes(e.name)) { store.data.last = e; store.save(); } });
  const APP = { store, router }; window.__APP = APP;
  const U = CUI.make({ N, store, router, APP, D });
  const { screen, describeLit, litCode, apply, wiringPanel, switchBar, lampChips, viewBar } = U;
  const caseById = id => D.cases.find(c => c.id === id);
  const status = (id, v) => { const s = (store.data.cases[id] || {})[v]; return s ? (s.closed ? 'closed' : s.maxStep > 0 ? 'open' : 'new') : 'new'; };
  const nClosed = () => D.cases.reduce((n, c) => n + ['main', 'retest'].filter(v => status(c.id, v) === 'closed').length, 0);
  const BADGE = ['甲', '乙', '丙', '丁'];

  /* ---------------- 暗盒工具 ---------------- */
  const candWires = (c, id, side) => { const cd = c.candidates.find(x => x.id === id); return cd.sides ? (side ? cd.sides[side] : null) : cd.wires; };
  const baseline = (c, wires) => ({ devices: K.clone(c.board), wires: K.clone(wires || []) });
  function applyAct(cc, a) {
    const s = K.clone(cc);
    if (a[0] === 'open') s.devices.find(d => d.id === a[1]).closed = false;
    if (a[0] === 'remove') s.devices.find(d => d.id === a[1]).removed = true;
    if (a[0] === 'allopen') s.devices.forEach(d => { if (d.type === 'switch') d.closed = false; });
    return s;
  }
  const actText = a => a[0] === 'none' ? '开关都合上、灯都装着' : a[0] === 'allopen' ? '开关全部断开' : a[0] === 'open' ? `只断开${N[a[1]]}` : `只拧下${N[a[1]]}`;
  const litText = (lamps, code) => lamps.map((l, i) => (lamps.length > 1 ? N[l] : '灯') + (code[i] === '1' ? '亮' : '灭')).join('、');
  /* 与起点相比改了几处；恰好一处且属于允许的测试，就是一次有效测试 */
  function oneAct(c, cc) {
    const ch = [];
    cc.devices.forEach(d => { if (d.type === 'switch' && !d.closed) ch.push(['open', d.id]); if (d.type === 'lamp' && d.removed) ch.push(['remove', d.id]); });
    if (ch.length !== 1) return { n: ch.length };
    const ok = c.acts.some(a => a[0] === ch[0][0] && a[1] === ch[0][1]);
    return { n: 1, act: ok ? ch[0] : null };
  }
  const sameAct = (a, b) => a[0] === b[0] && a[1] === b[1];

  /* ======================= 首页：一个能拨的暗盒 ======================= */
  router.add('home', () => {
    const H = D.home; let c = K.clone(H.circuit); const start = K.clone(c);
    const badge = K.el('div', { class: 'badge-live', 'data-k': 'home-badge' });
    const set = () => { const r = Circuit.solve(c), o = oneAct({ acts: [['open', 'SL'], ['open', 'SR']] }, c); badge.innerHTML = o.n === 1 && o.act ? `${actText(o.act)}：<b>${litText(['LL', 'LR'], litCode(c, ['LL', 'LR']))}</b>` : `左灯<b>${r.lit.LL ? '亮' : '灭'}</b> · 右灯<b>${r.lit.LR ? '亮' : '灭'}</b>`; };
    const stage = CSTAGE.Stage({ circuit: c, names: N, darkbox: true, onAction: a => { if (a.type !== 'toggle') return; const r = apply(c, a); if (!r.ok) return; c = r.c; stage.setCircuit(c); K.Sound.play('tick'); set(); } });
    const tog = id => { c = apply(c, { type: 'toggle', id }).c; stage.setCircuit(c); K.Sound.play('tick'); set(); };
    set();
    const last = store.data.last;
    const node = screen('home', K.topbar({ title: D.product.title, sub: D.product.sub, app: APP }),
      K.el('div', { class: 'hero' }, K.el('div', { class: 'q', text: H.question }), K.el('div', { class: 'tip', text: H.tip }), badge),
      K.el('div', { class: 'stage' }, stage.el),
      K.el('div', { class: 'home-seg' }, K.el('button', { class: 'btn small', 'data-k': 'home-sl', onclick: () => tog('SL') }, '拨左开关'), K.el('button', { class: 'btn small', 'data-k': 'home-sr', onclick: () => tog('SR') }, '拨右开关'), K.el('button', { class: 'btn small ghost', 'data-k': 'home-reset', onclick: () => { c = K.clone(start); stage.setCircuit(c); set(); } }, '都合上')),
      K.el('div', { class: 'entry' },
        K.el('button', { class: 'btn primary', 'data-k': 'go-cases', onclick: () => router.go('cases') }, '开始查案', K.el('small', { text: `4 个案件 · 每案带复验 · 已结 ${nClosed()}/8` })),
        K.el('button', { class: 'btn secondary', 'data-k': 'go-puzzle', onclick: () => router.go('puzzle') }, '我来出一题', K.el('small', { text: '记下两次开关结果，让家人接出来' }))),
      K.el('div', { class: 'links' },
        last ? K.el('button', { class: 'btn small', 'data-k': 'continue', onclick: () => router.go(last.name, last.params) }, '▶ 继续上次') : null,
        K.el('button', { class: 'btn small', 'data-k': 'go-progress', onclick: () => router.go('progress') }, '我的结案记录'),
        K.el('button', { class: 'btn small', 'data-k': 'go-parent', onclick: () => router.go('parent') }, '家长看这里')));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 案卷 ======================= */
  router.add('cases', () => {
    const grid = K.el('div', { class: 'path' });
    D.cases.forEach((c, i) => {
      const m = status(c.id, 'main'), r = status(c.id, 'retest');
      grid.appendChild(K.el('div', { class: 'casefile' + (m === 'closed' ? ' done' : '') },
        K.el('button', { class: 'lv', 'data-k': 'open-' + c.id, onclick: () => router.go('case', { id: c.id, ver: 'main' }) },
          K.el('div', { class: 'num', text: String(i + 1) }), K.el('div', {}, K.el('h3', { text: c.title }), K.el('p', { text: c.story.slice(0, 34) + '……' }), K.el('span', { class: 'skill', text: c.skill })),
          m === 'closed' ? K.el('span', { class: 'chip ok state' }, '已结案') : m === 'open' ? K.el('span', { class: 'chip info state' }, '调查中') : null),
        K.el('button', { class: 'retest' + (m === 'closed' ? '' : ' locked'), 'data-k': 'open-' + c.id + '-retest', 'aria-disabled': m === 'closed' ? null : 'true', onclick: () => m === 'closed' ? router.go('case', { id: c.id, ver: 'retest' }) : K.toast('先把主案结案，复验才会出现') },
          K.el('span', { text: '复验' }), K.el('span', { class: 'muted', text: m === 'closed' ? '换了一个条件，照抄上次的答案不灵了' : '主案结案后开放' }), r === 'closed' ? K.el('span', { class: 'chip ok' }, '已结案') : null)));
    });
    return screen('', K.topbar({ title: '案卷', sub: '自己动手取证', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '每个案子都要你亲手测试：一次只改一处，记下结果，再用记录说话。看不见的线，用亮灭来推。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 案件 ======================= */
  router.add('case', p => {
    const c = caseById(p.id), v = p.ver || 'main', V = c.versions[v];
    const cs0 = store.data.cases[c.id] || (store.data.cases[c.id] = {});
    const cs = cs0[v] || (cs0[v] = { step: 0, maxStep: 0, hyp: null, choice: null, side: null, recs: [], sel: [], benches: {}, bench: null, closed: false, fb: null, repaired: false, repair: null, swap: null, fixed: false });
    const STEPS = c.type === 'swap' ? ['现场', '猜想', '换件测试', '核对', '修好', '结案'] : ['现场', '猜想', '暗盒测试', '复原台对照', '核对'].concat(c.repair ? ['修好'] : []).concat(['结案']);
    const LAST = STEPS.length - 1;
    let stage = null, dock = null, stepNav = null, msg = '', kind = 'info';
    const node = screen('case-screen'), body = K.el('div', { class: 'work case-body' });
    const top = K.topbar({ title: `${c.title}${v === 'retest' ? ' · 复验' : ''}`, sub: c.tag + (v === 'retest' ? ' · 换了一个条件' : ''), onBack: () => router.back(), app: APP });
    node.append(top, body);
    const setStep = i => { cs.step = i; cs.maxStep = Math.max(cs.maxStep, i); store.save(); render(); };
    const hist = K.History();

    /* ---------- swap：一次只换一件 ---------- */
    const realC = cc => { const s = K.clone(cc); s.devices.forEach(d => { d.faulty = d.id === V.faulty && (d.part || 'orig') === 'orig'; }); return s; };
    const origC = () => K.clone(c.c);
    const swapRec = (part, on) => ({ id: 'r' + K.uid(), part, lit: on, at: K.now() });
    function doSwap(part) {
      const cur = cs.swap || origC(); let note = '';
      const already = cur.devices.find(d => d.part === 'spare');
      const next = origC();
      if (already && already.id !== part) note = `试下一件前，先把刚才换上的${N[already.id]}还原成原来的。`;
      if (already && already.id === part) { cs.swap = origC(); msg = `把${N[part]}还原成了原来的。`; kind = 'info'; store.save(); stage.setCircuit(realC(cs.swap)); renderDock(); return; }
      next.devices.find(d => d.id === part).part = 'spare'; cs.swap = next;
      const on = Circuit.solve(realC(next)).lit.La;
      cs.recs.push(swapRec(part, on)); K.Sound.play('shot');
      msg = (note ? note + '<br>' : '') + `只换了<b>${N[part]}</b>：灯<b>${on ? '亮了' : '还是不亮'}</b>。已经记下。`; kind = on ? 'ok' : 'info';
      store.save(); stage.setCircuit(realC(cs.swap)); renderDock();
    }
    function swapDock() {
      K.clear(dock); const cur = cs.swap || origC();
      dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: '每次只换一件备用件，看灯亮不亮。试下一件前会自动还原。' })));
      dock.appendChild(K.sayBox(msg || '先自己重做一次现场做过的“只换灯泡”，再试试别的。', kind));
      dock.appendChild(lampChips(realC(cur)));
      dock.appendChild(K.el('div', { class: 'ctl-row' }, c.parts.map(pt => K.el('button', { class: 'btn small' + (cur.devices.find(d => d.id === pt).part === 'spare' ? ' primary' : ''), 'data-k': 'swap-' + pt, onclick: () => doSwap(pt) }, (cur.devices.find(d => d.id === pt).part === 'spare' ? '还原' : '只换') + N[pt]))));
      dock.appendChild(K.el('div', { class: 'ctl-row' }, K.el('button', { class: 'btn small ghost', 'data-k': 'swap-reset', onclick: () => { cs.swap = origC(); stage.setCircuit(realC(cs.swap)); msg = '还原成原来的装置了。'; store.save(); renderDock(); } }, '全部还原'), switchBar(cur, a => { const r = apply(cur, a); if (r.ok) { cs.swap = r.c; stage.setCircuit(realC(r.c)); store.save(); renderDock(); } })));
      dock.appendChild(recList(false));
      dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-check', onclick: () => setStep(3) }, '去核对 →'));
    }
    const recLabel = r => c.type === 'swap' ? `只换${N[r.part]} → 灯${r.lit ? '亮了' : '不亮'}` : `${actText(r.act)} → ${litText(c.lamps, r.lit)}`;
    function recList(selectable) {
      const list = cs.recs;
      return K.el('div', { class: 'reclist', 'data-k': selectable ? 'pick-recs' : 'recs' }, K.el('div', { class: 'muted', style: { fontSize: '13px', fontWeight: 600 }, text: `我的记录（${list.length} 条，记下后不会被改动）` }),
        list.length ? list.map((r, i) => K.el(selectable ? 'button' : 'div', { class: 'recrow' + (cs.sel.includes(r.id) ? ' sel' : ''), 'data-rec': r.id, 'aria-pressed': selectable ? String(cs.sel.includes(r.id)) : null,
          onclick: selectable ? ev => { const on = !cs.sel.includes(r.id); cs.sel = on ? cs.sel.concat(r.id) : cs.sel.filter(x => x !== r.id); ev.currentTarget.classList.toggle('sel', on); ev.currentTarget.setAttribute('aria-pressed', String(on)); K.Sound.play('tap'); store.save(); } : null },
          K.el('span', { class: 'n', text: String(i + 1) }), K.el('span', { text: recLabel(r) }))) : K.el('div', { class: 'muted', style: { fontSize: '13px' }, text: '还没有记录。' }));
    }
    function swapSubmit() {
      const say = (m, k) => { cs.fb = m; cs.fbKind = k || 'bad'; K.Sound.play(k === 'ok' ? 'ok' : 'err'); store.save(); render(); };
      const sel = cs.recs.filter(r => cs.sel.includes(r.id));
      if (!cs.choice) return say('先选一个你认为坏了的部件。', 'warn');
      if (!cs.recs.some(r => r.part === c.given)) return say(`先自己重做一次现场做过的“只换${N[c.given]}”。`, 'warn');
      const on = sel.filter(r => r.lit), off = sel.filter(r => !r.lit);
      if (!on.length) { const untested = c.parts.filter(pt => !cs.recs.some(r => r.part === pt)); return say(untested.length ? `${untested.map(x => N[x]).join('、')}还没试过。什么操作能把剩下的说法分开？` : '再挑一条“换上后灯亮了”的记录。'); }
      if (on.some(r => r.part !== cs.choice)) return say(`你挑的记录里，只换${N[on[0].part]}灯就亮了——说明问题在${N[on[0].part]}，不是${N[cs.choice]}。`);
      if (!off.length) return say('再挑一条“换了还是不亮”的记录，说明别的部件不是原因。', 'warn');
      cs.fb = null; cs.keyRecs = sel.map(r => r.id); K.Sound.play('ok'); store.save(); setStep(4);
    }
    function fixDock() {
      K.clear(dock); const cur = cs.fixC || realC(origC());
      dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: `把坏的${N[V.faulty]}正式换成备用件，再拨一次开关（先断开、再合上）检查。` })));
      dock.appendChild(K.sayBox(msg || '修好了才能结案。', kind)); dock.appendChild(lampChips(cur));
      dock.appendChild(K.el('div', { class: 'ctl-row' }, K.el('button', { class: 'btn primary small', 'data-k': 'install', disabled: cs.installed ? true : null, onclick: () => { const s = origC(); s.devices.find(d => d.id === V.faulty).part = 'spare'; cs.fixC = realC(s); cs.installed = true; cs.fixOff = false; stage.setCircuit(cs.fixC); msg = `换上了备用${N[V.faulty]}，灯${Circuit.solve(cs.fixC).lit.La ? '亮了' : '还不亮'}。现在拨一次开关检查。`; kind = 'ok'; K.Sound.play('snap'); store.save(); renderDock(); } }, `正式换上备用${N[V.faulty]}`),
        switchBar(cur, a => { if (!cs.installed) { msg = '先把坏的部件换掉。'; kind = 'warn'; renderDock(); return; } const r = apply(cur, a); if (!r.ok) return; cs.fixC = r.c; stage.setCircuit(r.c); const sw = r.c.devices.find(d => d.id === 'S'); if (!sw.closed) cs.fixOff = true; else if (cs.fixOff && Circuit.solve(r.c).lit.La) { cs.fixed = true; msg = '断开灭、合上亮——修好了。'; kind = 'ok'; K.Sound.play('ok'); } K.Sound.play('tick'); store.save(); renderDock(); })));
      dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'close-case', disabled: cs.fixed ? null : true, onclick: () => { cs.closed = true; cs.closedAt = K.now(); K.Sound.play('win'); K.confetti(); store.save(); setStep(LAST); } }, cs.fixed ? '结案 →' : '修好并检查后才能结案'));
    }

    /* ---------- darkbox：暗盒测试 / 复原台 / 修复 ---------- */
    const truthWires = () => candWires(c, V.truth, V.side);
    const order = (V.order || []).map(id => c.candidates.find(x => x.id === id));
    const badgeOf = id => BADGE[V.order.indexOf(id)];
    function boxDock() {
      K.clear(dock); const cc = cs.box || baseline(c, truthWires());
      dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: '每次从“都合上、都亮着”开始，只改一处，看看灯怎样。结果会自动记下。' })));
      dock.appendChild(K.sayBox(msg || '在 3D 暗盒上点开关' + (c.acts[0][0] === 'remove' ? '或灯泡' : '') + '，或者用下面的按钮。', kind));
      dock.appendChild(lampChips(cc));
      const act = a => { const r = apply(cc, a); if (!r.ok) return; boxChange(r.c); };
      dock.appendChild(c.acts[0][0] === 'open' ? switchBar(cc, act) : K.el('div', { class: 'ctl-row' }, switchBar(cc, act), U.lampsOf(cc).map(l => K.toggle(`${N[l.id]}${l.removed ? '已拧下' : '装着'}`, !l.removed, () => act({ type: 'lamp', id: l.id }), { 'data-k': 'lamp-' + l.id }))));
      dock.appendChild(K.el('button', { class: 'btn small ghost', 'data-k': 'box-reset', onclick: () => { cs.box = baseline(c, truthWires()); stage.setCircuit(cs.box); msg = '回到起点：开关都合上、灯都装着。'; kind = 'info'; store.save(); renderDock(); } }, '恢复起点'));
      dock.appendChild(recList(false));
      dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-bench', onclick: () => setStep(3) }, '去复原台对照 →'));
    }
    function boxChange(n) {
      cs.box = n; stage.setCircuit(n); K.Sound.play('tick');
      const o = oneAct(c, n), code = litCode(n, c.lamps);
      if (o.n === 0) { msg = '回到起点了：' + litText(c.lamps, code) + '。'; kind = 'info'; }
      else if (o.n > 1) { msg = '一次改了不止一处，分不清是谁造成的。先点“恢复起点”。'; kind = 'warn'; }
      else if (!o.act) { msg = '这个案子要测的不是这个。'; kind = 'warn'; }
      else if (cs.recs.some(r => sameAct(r.act, o.act))) { msg = `${actText(o.act)}：${litText(c.lamps, code)}。这一条已经记过了。`; kind = 'info'; }
      else { cs.recs.push({ id: 'r' + K.uid(), act: o.act, lit: code, at: K.now() }); msg = `记下了：${actText(o.act)} → <b>${litText(c.lamps, code)}</b>。`; kind = 'ok'; K.Sound.play('shot'); }
      store.save(); renderDock();
    }
    function benchDock() {
      K.clear(dock);
      const id = cs.bench || order[0].id, cd = c.candidates.find(x => x.id === id), B = cs.benches[id] || (cs.benches[id] = { side: null, c: null, done: [] });
      dock.appendChild(K.el('div', { class: 'bench-tabs' }, K.seg(order.map(x => [x.id, `复原台${badgeOf(x.id)}`]), id, nid => { cs.bench = nid; msg = ''; store.save(); render(); }, '切换复原台')));
      dock.appendChild(K.el('div', { class: 'bench-title' }, K.el('b', { text: `复原台${badgeOf(id)}：${cd.name}` })));
      if (cd.sides) dock.appendChild(K.el('div', { class: 'ctl-row' }, K.seg(Object.entries(cd.sideNames), B.side || '', s => { B.side = s; B.c = baseline(c, cd.sides[s]); B.done = []; stage.setCircuit(B.c); msg = '这个复原台按“' + cd.sideNames[s] + '”接好了。'; store.save(); renderDock(); }, '总开关在哪边')));
      if (cd.sides && !B.side) { dock.appendChild(K.sayBox('这种接法里，总开关可能在左边，也可能在右边。先选一边，复原台才会接好。', 'info')); }
      else {
        const cc = B.c || (B.c = baseline(c, candWires(c, id, B.side)));
        dock.appendChild(K.sayBox(msg || '这个复原台的线看得见。在它上面做和暗盒一样的测试，比一比结果。', kind)); dock.appendChild(lampChips(cc));
        const act = a => { const r = apply(cc, a); if (!r.ok) return; B.c = r.c; stage.setCircuit(r.c); K.Sound.play('tick'); const o = oneAct(c, r.c); if (o.n === 1 && o.act) { const code = litCode(r.c, c.lamps); if (!B.done.some(x => sameAct(x.act, o.act))) B.done.push({ act: o.act, lit: code }); const box = cs.recs.find(x => sameAct(x.act, o.act)); msg = `复原台${badgeOf(id)}：${actText(o.act)} → <b>${litText(c.lamps, code)}</b>` + (box ? `（暗盒是 ${litText(c.lamps, box.lit)}，${box.lit === code ? '<b>一样</b>' : '<b>不一样</b>'}）` : '。暗盒上还没做过这个测试。'); kind = box && box.lit === code ? 'ok' : 'info'; } else { msg = Circuit.solve(r.c) && describeLit(r.c); kind = 'info'; } store.save(); renderDock(); };
        dock.appendChild(c.acts[0][0] === 'open' ? switchBar(cc, act) : K.el('div', { class: 'ctl-row' }, switchBar(cc, act), U.lampsOf(cc).map(l => K.toggle(`${N[l.id]}${l.removed ? '已拧下' : '装着'}`, !l.removed, () => act({ type: 'lamp', id: l.id }), { 'data-k': 'lamp-' + l.id }))));
        dock.appendChild(K.el('button', { class: 'btn small ghost', 'data-k': 'bench-reset', onclick: () => { B.c = baseline(c, candWires(c, id, B.side)); stage.setCircuit(B.c); msg = '复原台回到起点。'; store.save(); renderDock(); } }, '恢复起点'));
        if (B.done.length) dock.appendChild(K.el('div', { class: 'ctl-row' }, B.done.map(x => K.el('span', { class: 'chip info' }, `${actText(x.act)} → ${litText(c.lamps, x.lit)}`))));
      }
      dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-check', onclick: () => setStep(4) }, '去核对 →'));
    }
    function boxSubmit() {
      const say = (m, k) => { cs.fb = m; cs.fbKind = k || 'bad'; K.Sound.play(k === 'ok' ? 'ok' : 'err'); store.save(); render(); };
      if (!cs.choice) return say('先选一种你认为暗盒里的接法。', 'warn');
      const cd = c.candidates.find(x => x.id === cs.choice);
      if (cd.sides && !cs.side) return say('这种接法还要说清楚：总开关在哪边？', 'warn');
      const sel = cs.recs.filter(r => cs.sel.includes(r.id));
      if (!sel.length) return say('从你在暗盒上做的测试里，挑出能说明问题的记录。', 'warn');
      const myW = candWires(c, cs.choice, cs.side), predict = (w, a) => litCode(applyAct(baseline(c, w), a), c.lamps);
      const bad = sel.find(r => predict(myW, r.act) !== r.lit);
      if (bad) return say(`你选的接法，${actText(bad.act)}会是“${litText(c.lamps, predict(myW, bad.act))}”，可暗盒记录是“${litText(c.lamps, bad.lit)}”。对不上。`);
      const alts = []; c.candidates.forEach(x => (x.sides ? Object.keys(x.sides).map(s => [x, s]) : [[x, null]]).forEach(([y, s]) => { if (y.id === cs.choice && s === cs.side) return; alts.push({ y, s, w: candWires(c, y.id, s) }); }));
      const alive = alts.filter(a => sel.every(r => predict(a.w, r.act) === r.lit));
      if (alive.length) { const a = alive[0]; return say(`你挑的记录，“${a.y.name}${a.s ? '（' + a.y.sideNames[a.s] + '）' : ''}”也做得出来。${c.wrongHint}`); }
      const B = cs.benches[cs.choice];
      const miss = sel.find(r => !(B && (B.side || null) === (cs.side || null) && B.done.some(x => sameAct(x.act, r.act) && x.lit === r.lit)));
      if (miss) return say(`在复原台${badgeOf(cs.choice)}${cd.sides ? '（' + cd.sideNames[cs.side] + '）' : ''}上也做一次“${actText(miss.act)}”，确认结果和暗盒一样。`, 'warn');
      cs.fb = null; cs.keyRecs = sel.map(r => r.id); K.Sound.play('ok');
      if (c.repair) { store.save(); setStep(5); } else { cs.closed = true; cs.closedAt = K.now(); K.Sound.play('win'); K.confetti(); store.save(); setStep(LAST); }
    }
    function repairDock() {
      K.clear(dock); const R = cs.repair || (cs.repair = { c: baseline(c, truthWires()), states: {}, sig: null });
      const cc = R.c;
      dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: c.repair.text })));
      dock.appendChild(K.sayBox(msg || '盒子打开了，线看得见了。拆线、接线，再拨开关试。', kind)); dock.appendChild(lampChips(cc));
      const nm = { '10': '只亮左灯', '01': '只亮右灯', '11': '两盏一起亮' };
      dock.appendChild(K.el('div', { class: 'ctl-row' }, c.repair.need.map(x => K.el('span', { class: 'chip ' + (R.states[x] ? 'ok' : 'lock'), 'data-k': 'state-' + x }, (R.states[x] ? '✓ ' : '') + nm[x]))));
      dock.appendChild(switchBar(cc, repairAct));
      if (stage.selectedWire !== null && stage.selectedWire !== undefined) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-sel', onclick: () => repairAct({ type: 'remove', id: stage.selectedWire }) }, '拆掉选中的线'));
      dock.appendChild(K.el('div', { class: 'ctl-row' }, K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { R.c = pr; stage.setCircuit(pr); store.save(); renderDock(); } } }, '↩ 撤销')));
      dock.appendChild(wiringPanel(cc, repairAct));
      const ok = c.repair.need.every(x => R.states[x]);
      dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'close-case', disabled: ok ? null : true, onclick: () => { cs.repaired = true; cs.repairedC = K.clone(R.c); cs.closed = true; cs.closedAt = K.now(); K.Sound.play('win'); K.confetti(); store.save(); setStep(LAST); } }, ok ? '修好了，结案 →' : '三种亮法都做到才能结案'));
    }
    function repairAct(a) {
      if (a.type === 'selectWire') { renderDock(); return; }
      const R = cs.repair, r = apply(R.c, a); if (!r.ok) { if (r.msg) { msg = r.msg; kind = 'warn'; K.Sound.play('err'); renderDock(); } return; }
      hist.push(R.c); const b = R.c; R.c = r.c; stage.setCircuit(r.c); msg = U.explain(b, r.c) || ''; kind = 'info'; K.Sound.play(a.type === 'toggle' ? 'tick' : 'snap');
      const sg = Circuit.wiringSig(r.c); if (sg !== R.sig) { if (Object.keys(R.states).length) msg += '<br><span class="muted">改了接线，三种亮法要在新接法下重新做到。</span>'; R.sig = sg; R.states = {}; }
      const code = litCode(r.c, ['LL', 'LR']); R.states[code] = true; if (code === '10' || code === '01') { msg += R.states['10'] && R.states['01'] ? '<br><b>两边都能单独亮了。</b>' : '<br><b>这次成功了，</b>试试把任务换给另一边。'; kind = 'ok'; }
      store.save(); renderDock();
    }
    /* ---------- 公共：现场、猜想、核对、结案 ---------- */
    function sceneBox() {
      const box = K.el('div', { class: 'recbox', 'data-k': 'record' }, K.el('div', { class: 'rec-head' }, K.el('span', { class: 'rec-dot' }), K.el('b', { text: '现场记录' })));
      const rows = c.type === 'swap' ? [`原来的装置：开关合上，灯不亮。`, `只换上备用${N[c.given]}：灯<b>还是不亮</b>。`]
        : [[['none']], V.given ? [V.given] : [['allopen']]].map(([a]) => `${actText(a)}：<b>${litText(c.lamps, litCode(applyAct(baseline(c, truthWires()), a), c.lamps))}</b>`);
      box.appendChild(K.el('ul', { class: 'rec-list' }, rows.map(t => K.el('li', { html: t }))));
      return box;
    }
    function hypButtons(key) {
      const opts = c.type === 'swap' ? c.hyps.map(([id, b, t]) => [id, b, t]) : order.map((x, i) => [x.id, BADGE[i], x.name]);
      const box = K.el('div', { class: 'hyps', role: 'group', 'aria-label': '选择说法' }, opts.map(([id, b, t]) => K.el('button', { class: 'hyp', 'aria-pressed': String(cs[key] === id), 'data-k': key + '-' + id, onclick: () => { cs[key] = cs[key] === id ? null : id; store.save(); K.Sound.play('tap'); render(); } }, K.el('span', { class: 'badge', text: b }), K.el('span', { text: t }))));
      const cd = c.type === 'darkbox' && c.candidates.find(x => x.id === cs[key]);
      if (key === 'choice' && cd && cd.sides) box.appendChild(K.el('div', { class: 'ctl-row', style: { paddingLeft: '48px' } }, K.seg(Object.entries(cd.sideNames), cs.side || '', s => { cs.side = s; store.save(); render(); }, '总开关在哪边')));
      return box;
    }
    function closing() {
      const key = c.type === 'swap' ? V.faulty : (V.side || V.truth);
      const box = K.el('div', { class: 'card closing', 'data-k': 'closing' }, K.el('div', { class: 'closed-stamp', text: '结案' }), K.el('h2', { text: '结案' }), K.el('p', { html: '<b>' + c.done[key] + '</b>' }));
      const keys = (cs.keyRecs || []).map(id => cs.recs.find(r => r.id === id)).filter(Boolean);
      box.appendChild(K.el('h3', { text: '你用来结案的记录' }));
      box.appendChild(K.el('ul', { class: 'rec-list' }, keys.map(r => K.el('li', { text: recLabel(r) }))));
      if (c.type === 'darkbox') {
        const tb = K.el('div', { class: 'truth' }, K.el('div', { class: 'tr th', style: { gridTemplateColumns: `1.4fr repeat(${keys.length},1fr)` } }, K.el('span', { text: '接法' }), keys.map(r => K.el('span', { text: actText(r.act) }))));
        c.candidates.forEach(x => (x.sides ? Object.keys(x.sides) : [null]).forEach(s => { const w = candWires(c, x.id, s); const good = keys.every(r => litCode(applyAct(baseline(c, w), r.act), c.lamps) === r.lit);
          tb.appendChild(K.el('div', { class: 'tr ' + (good ? 'ok' : 'bad'), style: { gridTemplateColumns: `1.4fr repeat(${keys.length},1fr)` } }, K.el('span', { text: x.name + (s ? '（' + x.sideNames[s] + '）' : '') }), keys.map(r => { const got = litCode(applyAct(baseline(c, w), r.act), c.lamps); return K.el('span', { text: litText(c.lamps, got) + (got === r.lit ? ' ✓' : ' ✗') }); }))); }));
        box.appendChild(K.el('h3', { text: '每种接法在这些测试下会怎样' })); box.appendChild(tb);
        if (cs.repaired) box.appendChild(K.el('p', { class: 'muted', text: '原暗盒的接法和你修好后的接法都已留档。修好后的接法：' + (cs.repairedC.wires || []).length + ' 根线，左右两盏灯能各自开关。' }));
      } else {
        const rp = K.el('button', { class: 'btn small', 'data-k': 'replay', onclick: () => replayFix(stageBox) }, '▶ 回放：旧件放回去 / 换上备用件');
        const stageBox = K.el('div', { class: 'stage', style: { height: '300px', padding: 0 } });
        box.append(rp, stageBox);
      }
      box.append(K.sayBox(c.closing, 'ok'), K.el('div', { class: 'parent-q', text: '家长可以追问：' + c.parentQ }),
        K.el('div', { class: 'row', style: { marginTop: '10px' } },
          v === 'main' ? K.el('button', { class: 'btn primary grow', 'data-k': 'to-retest', onclick: () => router.go('case', { id: c.id, ver: 'retest' }, { replace: true }) }, '开始复验 →') : null,
          v === 'retest' && D.cases[D.cases.indexOf(c) + 1] ? K.el('button', { class: 'btn primary grow', 'data-k': 'next-case', onclick: () => router.go('case', { id: D.cases[D.cases.indexOf(c) + 1].id, ver: 'main' }, { replace: true }) }, '下一个案件 →') : null,
          K.el('button', { class: 'btn', 'data-k': 'to-cases', onclick: () => router.back() }, '回到案卷')));
      return box;
    }
    /* 结案回放：真的把旧件放回去（灯灭），再换上备用件（灯亮） */
    function replayFix(host) {
      if (stage) { stage.destroy(); stage = null; }
      const old = realC(origC()), fixed = (() => { const s = origC(); s.devices.find(d => d.id === V.faulty).part = 'spare'; return realC(s); })();
      stage = CSTAGE.Stage({ circuit: fixed, names: N, explain: true, wiring: false }); K.clear(host); host.appendChild(stage.el);
      const cap = K.el('div', { class: 'muted', 'data-k': 'replay-cap', style: { fontSize: '13px' } }); host.after(cap);
      const seq = [[fixed, `换上备用${N[V.faulty]}：灯亮。`], [old, `把旧${N[V.faulty]}放回去：灯又不亮了。`], [fixed, `再换上备用${N[V.faulty]}：灯又亮了。`]];
      let i = 0; const nx = () => { if (!stage || i >= seq.length) return; stage.setCircuit(seq[i][0]); cap.textContent = seq[i][1]; i++; setTimeout(nx, K.reduced() ? 50 : 1400); }; nx();
    }
    function renderDock() {
      if (!dock) return;
      if (c.type === 'swap') return cs.step === 2 ? swapDock() : fixDock();
      if (cs.step === 2) return boxDock(); if (cs.step === 3) return benchDock(); return repairDock();
    }
    function render() {
      if (stage) { stage.destroy(); stage = null; } dock = null; K.clear(body); if (stepNav) stepNav.remove();
      const steps = STEPS.map((l, i) => ({ id: 's' + i, label: l }));
      const checkIdx = c.type === 'swap' ? 3 : 4;
      stepNav = K.stepper(steps, cs.step, cs.closed ? LAST : Math.min(cs.maxStep, checkIdx) - 1, i => { if (i > checkIdx && !cs.closed) return; setStep(i); });
      top.after(stepNav);
      const pane = K.el('div', { class: 'scroll grow case-pane' }), col = K.el('div', { class: 'case-col' }); pane.appendChild(col);
      const withStage = (cfg) => { stage = CSTAGE.Stage(Object.assign({ names: N }, cfg)); viewBar(stage); dock = K.el('div', { class: 'dock panel' }); body.append(K.el('div', { class: 'stage' }, stage.el), dock); renderDock(); };
      if (cs.step === 0) {
        col.append(K.el('div', { class: 'story' }, K.el('div', { class: 'who', text: c.tag + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { text: v === 'retest' ? c.retestStory : c.story })), sceneBox(),
          K.el('button', { class: 'btn primary block', 'data-k': 'start', onclick: () => setStep(cs.maxStep > 0 && !cs.closed ? Math.min(cs.maxStep, checkIdx) : 1) }, cs.maxStep > 0 && !cs.closed ? '继续调查 →' : '开始调查 →'),
          cs.maxStep > 0 ? K.el('button', { class: 'btn ghost block', 'data-k': 'restart-case', onclick: async () => { if (!await K.confirm('重开这个案子？', '这个版本的记录、选择和进度都会清空，另一个版本不受影响。', '重开')) return; delete store.data.cases[c.id][v]; store.save(); router.go('case', { id: c.id, ver: v }, { replace: true }); } }, '重开这个案子') : '');
        body.appendChild(pane);
      } else if (cs.step === 1) {
        col.append(K.el('h2', { text: c.type === 'swap' ? '你觉得哪一件坏了？' : '你觉得暗盒里是哪种接法？' }), K.el('p', { class: 'muted', text: '先选一个也可以，之后随时能改。选对了也不会直接过关——要靠你自己测试。' }), hypButtons('hyp'),
          K.el('button', { class: 'btn primary block', 'data-k': 'to-probe', onclick: () => setStep(2) }, c.type === 'swap' ? '去换件测试 →' : '去暗盒测试 →'));
        body.appendChild(pane);
      } else if (cs.step === 2) {
        if (c.type === 'swap') withStage({ circuit: realC(cs.swap || origC()), explain: false, wiring: false, onAction: a => { if (a.type === 'toggle') { const cur = cs.swap || origC(); const r = apply(cur, a); if (r.ok) { cs.swap = r.c; stage.setCircuit(realC(r.c)); K.Sound.play('tick'); store.save(); renderDock(); } } } });
        else withStage({ circuit: cs.box || baseline(c, truthWires()), darkbox: true, explain: false, onAction: a => { if (a.type !== 'toggle' && a.type !== 'lamp') return; if (a.type === 'lamp' && c.acts[0][0] !== 'remove') return; const r = apply(cs.box || baseline(c, truthWires()), a); if (r.ok) boxChange(r.c); } });
      } else if (cs.step === 3 && c.type === 'darkbox') {
        const id = cs.bench || order[0].id, B = cs.benches[id] || (cs.benches[id] = { side: null, c: null, done: [] }), cd = c.candidates.find(x => x.id === id);
        withStage({ circuit: B.c || baseline(c, cd.sides ? (B.side ? cd.sides[B.side] : []) : cd.wires), explain: true, wiring: false, onAction: a => { if (a.type === 'toggle' || (a.type === 'lamp' && c.acts[0][0] === 'remove')) { const btn = dock.querySelector(`[data-k="${a.type === 'toggle' ? 'sw-' : 'lamp-'}${a.id}"]`); if (btn) btn.click(); } } });
      } else if (cs.step === checkIdx) {
        col.append(K.el('h2', { text: '核对' }), sceneBox(),
          K.el('div', { class: 'card' }, K.el('h3', { text: c.type === 'swap' ? '1. 坏的是哪一件？' : '1. 暗盒里是哪种接法？' }), hypButtons('choice'),
            K.el('h3', { style: { marginTop: '12px' }, text: '2. 挑出能说明问题的记录（可多选）' }), recList(true),
            cs.fb ? K.sayBox(cs.fb, cs.fbKind || 'bad') : null,
            K.el('div', { class: 'row', style: { marginTop: '10px' } },
              K.el('button', { class: 'btn', 'data-k': 'back-probe', onclick: () => setStep(2) }, '← 回去测试'),
              K.el('button', { class: 'btn primary grow', 'data-k': 'submit', onclick: c.type === 'swap' ? swapSubmit : boxSubmit }, '提交核对'))));
        body.appendChild(pane);
      } else if (cs.step === LAST) { body.appendChild(pane); col.appendChild(closing()); }
      else if (c.type === 'swap') withStage({ circuit: cs.fixC || realC(origC()), explain: true, wiring: false, onAction: a => { if (a.type === 'toggle') { const b = dock.querySelector('[data-k="sw-S"]'); if (b) b.click(); } } });
      else withStage({ circuit: (cs.repair && cs.repair.c) || baseline(c, truthWires()), explain: true, onAction: repairAct });
    }
    render();
    return { node, cleanup: () => { if (stage) stage.destroy(); } };
  });

  /* ======================= 结案记录 / 家长页 ======================= */
  router.add('progress', () => {
    const list = K.el('div', { class: 'prog-list' }); list.appendChild(K.el('h2', { text: `已结案 ${nClosed()} / 8` }));
    D.cases.forEach(c => ['main', 'retest'].forEach(v => { const s = (store.data.cases[c.id] || {})[v], closed = s && s.closed;
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': `prog-${c.id}-${v}` }, K.el('div', { class: 'ph' + (closed ? ' on' : ''), text: c.tag.slice(-1) }),
        K.el('div', { class: 'grow' }, K.el('h3', { text: `${c.title}${v === 'retest' ? ' · 复验' : ''}` }), K.el('p', { class: 'muted', style: { fontSize: '13px', margin: 0 }, text: closed ? `用了 ${(s.keyRecs || []).length} 条记录结案${s.repaired ? '，并按委托修好了' : s.fixed ? '，并换好了坏件' : ''}` : (s && s.maxStep ? '调查中' : '还没开始') })),
        K.el('button', { class: 'btn small', 'data-k': `redo-${c.id}-${v}`, onclick: () => v === 'retest' && status(c.id, 'main') !== 'closed' ? K.toast('先把主案结案') : router.go('case', { id: c.id, ver: v }) }, closed ? '看记录' : '去查案'))); }));
    return screen('', K.topbar({ title: '我的结案记录', sub: '点任意一项回看或重查', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, list));
  });
  router.add('parent', () => {
    const col = K.el('div', { class: 'prog-list' });
    col.appendChild(K.el('div', { class: 'card' }, K.el('h2', { text: '这个作品在练什么' }), K.el('p', { text: '孩子面对看不见的接线或说不清的故障，要亲手做测试：一次只换一件、一次只拨一个开关，用自己记下的结果排除说法，最后还要把东西修好。乱点答案不能过关。' })));
    let any = false;
    D.cases.forEach(c => ['main', 'retest'].forEach(v => { const s = (store.data.cases[c.id] || {})[v]; if (!s || !s.closed) return; any = true;
      const keys = (s.keyRecs || []).map(id => s.recs.find(r => r.id === id)).filter(Boolean);
      const lab = r => c.type === 'swap' ? `只换${N[r.part]} → 灯${r.lit ? '亮' : '不亮'}` : `${actText(r.act)} → ${litText(c.lamps, r.lit)}`;
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: `${c.tag}：${c.title}${v === 'retest' ? '（复验）' : ''}` }), K.el('p', { class: 'muted', text: '孩子用来结案的记录：' + keys.map(lab).join('；') + `。一共做了 ${s.recs.length} 次测试。` }), K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ }))); }));
    if (!any) col.appendChild(K.el('div', { class: 'card' }, K.el('p', { text: '孩子结案后，这里会出现他实际做过的测试和一句可以追问的问题。这里不打分，也不贴能力标签。' })));
    col.appendChild(K.el('details', { class: 'card' }, K.el('summary', { text: '展开：对应学段和内容边界' }), D.parent.levels.map(([h, t]) => K.el('p', {}, K.el('b', { text: h + '：' }), t))));
    return screen('', K.topbar({ title: '家长看这里', sub: '一分钟看懂孩子做了什么', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, col));
  });

  const dbl = D.cases.find(c => c.id === 'K2');
  U.addPuzzle({ devices: dbl.board, wires: [] }, [{ name: '左总控', c: { devices: dbl.board, wires: dbl.candidates[2].sides.left } }, { name: '两条路', c: { devices: dbl.board, wires: dbl.candidates[1].wires } }, { name: '一条路', c: { devices: dbl.board, wires: dbl.candidates[0].wires } }]);
  U.addSettings('案件进度、记录、出题和设置都会清空。');
  U.boot();
})();
